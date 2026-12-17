<?php
include '../config/db.php';
include '../header.php';
header('Content-Type: application/json');

$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'getUserHistory':
        getUserHistory();
        break;
    case 'getTransactionDetails':
        getTransactionDetails();
        break;
    case 'getUserOrderStats':
        getUserOrderStats();
        break;
    default:
        echo json_encode([
            'type' => 'error',
            'message' => 'Invalid action'
        ]);
        break;
}

function getUserHistory() {
    global $connect;
    
    try {
        $username = isset($_GET['username']) ? $_GET['username'] : '';
        
        if (empty($username)) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Username is required'
            ]);
            return;
        }

        $user_stmt = $connect->prepare("SELECT user_id FROM users WHERE username = ?");
        $user_stmt->bind_param("s", $username);
        $user_stmt->execute();
        $user_result = $user_stmt->get_result();
        
        if ($user_result->num_rows === 0) {
            echo json_encode([
                'type' => 'error',
                'message' => 'User not found'
            ]);
            return;
        }
        
        $user_data = $user_result->fetch_assoc();
        $user_id = $user_data['user_id'];

        $stmt = $connect->prepare("
            SELECT 
                t.transaction_id,
                t.full_name,
                t.shipping_address,
                t.payment_method,
                t.total_amount,
                t.transaction_date,
                t.status,
                COUNT(o.order_id) as item_count,
                GROUP_CONCAT(
                    CONCAT(o.product_name, ' (Qty: ', o.quantity, ')')
                    SEPARATOR '; '
                ) as items_summary,
                MIN(o.order_date) as order_date
            FROM transaction t
            LEFT JOIN orders o ON t.order_id = o.order_id
            WHERE t.user_id = ?
            GROUP BY t.transaction_id, t.full_name, t.shipping_address, t.payment_method, t.total_amount, t.transaction_date, t.status
            ORDER BY t.transaction_date DESC
        ");
        
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $transactions = [];
        while ($row = $result->fetch_assoc()) {
            $transactions[] = [
                'transaction_id' => $row['transaction_id'],
                'full_name' => $row['full_name'],
                'shipping_address' => $row['shipping_address'],
                'payment_method' => $row['payment_method'],
                'total_amount' => floatval($row['total_amount']),
                'transaction_date' => $row['transaction_date'],
                'order_date' => $row['order_date'],
                'status' => $row['status'],
                'item_count' => intval($row['item_count']),
                'items_summary' => $row['items_summary']
            ];
        }

        $orders_stmt = $connect->prepare("
            SELECT 
                o.order_id,
                o.product_name,
                o.quantity,
                o.order_date,
                t.transaction_id,
                t.total_amount,
                t.status as transaction_status,
                t.payment_method,
                t.transaction_date
            FROM orders o 
            LEFT JOIN transaction t ON o.order_id = t.order_id 
            WHERE o.username = ? 
            ORDER BY o.order_date DESC
        ");
        
        $orders_stmt->bind_param("s", $username);
        $orders_stmt->execute();
        $orders_result = $orders_stmt->get_result();
        
        $orders = [];
        while ($row = $orders_result->fetch_assoc()) {
            $orders[] = [
                'order_id' => intval($row['order_id']),
                'product_name' => $row['product_name'],
                'quantity' => intval($row['quantity']),
                'order_date' => $row['order_date'],
                'transaction_id' => $row['transaction_id'] ? intval($row['transaction_id']) : null,
                'total_amount' => $row['total_amount'] ? floatval($row['total_amount']) : null,
                'transaction_status' => $row['transaction_status'],
                'payment_method' => $row['payment_method'],
                'transaction_date' => $row['transaction_date']
            ];
        }

        echo json_encode([
            'type' => 'success',
            'data' => [
                'transactions' => $transactions,
                'orders' => $orders,
                'total_transactions' => count($transactions),
                'total_orders' => count($orders)
            ]
        ]);

    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Failed to fetch user history: ' . $e->getMessage()
        ]);
    }
}

function getTransactionDetails() {
    global $connect;
    
    try {
        $transaction_id = isset($_GET['transaction_id']) ? intval($_GET['transaction_id']) : 0;
        
        if ($transaction_id <= 0) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Valid transaction ID is required'
            ]);
            return;
        }

        $stmt = $connect->prepare("
            SELECT 
                t.*,
                u.username,
                u.email
            FROM transaction t 
            JOIN users u ON t.user_id = u.user_id 
            WHERE t.transaction_id = ?
        ");
        
        $stmt->bind_param("i", $transaction_id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Transaction not found'
            ]);
            return;
        }

        $transaction = $result->fetch_assoc();

        $orders_stmt = $connect->prepare("
            SELECT 
                o.*,
                p.product_image,
                p.price as unit_price,
                p.category,
                p.brand
            FROM orders o
            LEFT JOIN products p ON o.product_name = p.name
            LEFT JOIN transaction t ON o.order_id = t.order_id
            WHERE t.user_id = ? 
            AND t.full_name = ?
            AND t.shipping_address = ?
            AND t.payment_method = ?
            AND t.transaction_date >= DATE_SUB(?, INTERVAL 5 MINUTE) 
            AND t.transaction_date <= DATE_ADD(?, INTERVAL 5 MINUTE)
            ORDER BY o.order_date ASC
        ");
        
        $orders_stmt->bind_param("isssss", 
            $transaction['user_id'],
            $transaction['full_name'],
            $transaction['shipping_address'],
            $transaction['payment_method'],
            $transaction['transaction_date'],
            $transaction['transaction_date']
        );
        
        $orders_stmt->execute();
        $orders_result = $orders_stmt->get_result();
        
        $orders = [];
        while ($row = $orders_result->fetch_assoc()) {
            $orders[] = [
                'order_id' => intval($row['order_id']),
                'product_name' => $row['product_name'],
                'quantity' => intval($row['quantity']),
                'order_date' => $row['order_date'],
                'product_image' => $row['product_image'],
                'unit_price' => $row['unit_price'] ? floatval($row['unit_price']) : null,
                'category' => $row['category'],
                'brand' => $row['brand']
            ];
        }

        echo json_encode([
            'type' => 'success',
            'data' => [
                'transaction' => [
                    'transaction_id' => intval($transaction['transaction_id']),
                    'user_id' => intval($transaction['user_id']),
                    'order_id' => $transaction['order_id'] ? intval($transaction['order_id']) : null,
                    'full_name' => $transaction['full_name'],
                    'shipping_address' => $transaction['shipping_address'],
                    'payment_method' => $transaction['payment_method'],
                    'total_amount' => floatval($transaction['total_amount']),
                    'transaction_date' => $transaction['transaction_date'],
                    'status' => $transaction['status'],
                    'username' => $transaction['username'],
                    'email' => $transaction['email']
                ],
                'orders' => $orders,
                'total_items' => count($orders)
            ]
        ]);

    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Failed to fetch transaction details: ' . $e->getMessage()
        ]);
    }
}

function getUserOrderStats() {
    global $connect;
    
    try {
        $username = isset($_GET['username']) ? $_GET['username'] : '';
        
        if (empty($username)) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Username is required'
            ]);
            return;
        }

        $user_stmt = $connect->prepare("SELECT user_id FROM users WHERE username = ?");
        $user_stmt->bind_param("s", $username);
        $user_stmt->execute();
        $user_result = $user_stmt->get_result();
        
        if ($user_result->num_rows === 0) {
            echo json_encode([
                'type' => 'error',
                'message' => 'User not found'
            ]);
            return;
        }
        
        $user_data = $user_result->fetch_assoc();
        $user_id = $user_data['user_id'];

        $stats_stmt = $connect->prepare("
            SELECT 
                COUNT(DISTINCT t.transaction_id) as total_transactions,
                COUNT(o.order_id) as total_orders,
                SUM(t.total_amount) as total_spent,
                AVG(t.total_amount) as average_order_value,
                SUM(o.quantity) as total_items_ordered,
                COUNT(CASE WHEN t.status = 'completed' THEN 1 END) as completed_orders,
                COUNT(CASE WHEN t.status = 'pending' THEN 1 END) as pending_orders,
                MAX(t.transaction_date) as last_order_date,
                MIN(t.transaction_date) as first_order_date
            FROM transaction t
            LEFT JOIN orders o ON t.order_id = o.order_id
            WHERE t.user_id = ?
        ");
        
        $stats_stmt->bind_param("i", $user_id);
        $stats_stmt->execute();
        $stats_result = $stats_stmt->get_result();
        $stats = $stats_result->fetch_assoc();

        $products_stmt = $connect->prepare("
            SELECT 
                o.product_name,
                SUM(o.quantity) as total_quantity,
                COUNT(o.order_id) as order_count
            FROM orders o
            WHERE o.username = ?
            GROUP BY o.product_name
            ORDER BY total_quantity DESC
            LIMIT 5
        ");
        
        $products_stmt->bind_param("s", $username);
        $products_stmt->execute();
        $products_result = $products_stmt->get_result();
        
        $top_products = [];
        while ($row = $products_result->fetch_assoc()) {
            $top_products[] = [
                'product_name' => $row['product_name'],
                'total_quantity' => intval($row['total_quantity']),
                'order_count' => intval($row['order_count'])
            ];
        }

        echo json_encode([
            'type' => 'success',
            'data' => [
                'stats' => [
                    'total_transactions' => intval($stats['total_transactions']),
                    'total_orders' => intval($stats['total_orders']),
                    'total_spent' => floatval($stats['total_spent'] ?? 0),
                    'average_order_value' => floatval($stats['average_order_value'] ?? 0),
                    'total_items_ordered' => intval($stats['total_items_ordered'] ?? 0),
                    'completed_orders' => intval($stats['completed_orders'] ?? 0),
                    'pending_orders' => intval($stats['pending_orders'] ?? 0),
                    'last_order_date' => $stats['last_order_date'],
                    'first_order_date' => $stats['first_order_date']
                ],
                'top_products' => $top_products
            ]
        ]);

    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Failed to fetch user statistics: ' . $e->getMessage()
        ]);
    }
}
?>