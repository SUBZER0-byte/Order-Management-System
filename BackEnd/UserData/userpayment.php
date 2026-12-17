<?php
include '../config/db.php';
include '../header.php';
header('Content-Type: application/json');

$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'placeOrder':
        placeOrder();
        break;
    case 'getUserOrders':
        getUserOrders();
        break;
    case 'getOrderDetails':
        getOrderDetails();
        break;
    case 'getUserTransactions':
        getUserTransactions();
        break;
    default:
        echo json_encode([
            'type' => 'error',
            'message' => 'Invalid action'
        ]);
        break;
}

function placeOrder() {
    global $connect;
    
    try {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input) {
            echo json_encode([
                'type' => 'error',
                'message' => 'No data received'
            ]);
            return;
        }

        if (!isset($input['user']) || !isset($input['cart']) || !isset($input['checkout_info']) || !isset($input['summary'])) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Missing required data fields'
            ]);
            return;
        }

        $user = $input['user'];
        $cart = $input['cart'];
        $checkout_info = $input['checkout_info'];
        $summary = $input['summary'];

        if (empty($checkout_info['name']) || empty($checkout_info['address'])) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Full name and shipping address are required'
            ]);
            return;
        }

        $stmt = $connect->prepare("SELECT user_id FROM users WHERE username = ?");
        $stmt->bind_param("s", $user['username']);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            echo json_encode([
                'type' => 'error',
                'message' => 'User not found'
            ]);
            return;
        }
        
        $user_data = $result->fetch_assoc();
        $user_id = $user_data['user_id'];
        
        $total_amount = $summary['discounted_total'];

        $check_stmt = $connect->prepare("SELECT COUNT(*) as count FROM transaction WHERE user_id = ? AND full_name = ? AND shipping_address = ? AND total_amount = ? AND transaction_date >= DATE_SUB(NOW(), INTERVAL 5 MINUTE)");
        $check_stmt->bind_param("issd", $user_id, $checkout_info['name'], $checkout_info['address'], $total_amount);
        $check_stmt->execute();
        $check_result = $check_stmt->get_result();
        $check_data = $check_result->fetch_assoc();

        if ($check_data['count'] > 0) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Duplicate transaction detected. Please wait a few minutes before placing another identical order.'
            ]);
            return;
        }

        $connect->begin_transaction();

        try {
            $order_stmt = $connect->prepare("INSERT INTO orders (username, product_name, quantity, order_date) VALUES (?, ?, ?, NOW())");
            $order_ids = [];
            
            foreach ($cart as $item) {
                $order_stmt->bind_param("ssi", $user['username'], $item['name'], $item['quantity']);
                
                if (!$order_stmt->execute()) {
                    throw new Exception("Failed to insert order item: " . $item['name']);
                }
                
                $order_ids[] = $connect->insert_id;
            }

            $payment_method_map = [
                'credit' => 'Stripe Payment',
                'paypal' => 'PayPal',
                'bank' => 'Cryptocurrency',
                'cod' => 'Cash on Delivery'
            ];
            
            $payment_method = isset($payment_method_map[$checkout_info['payment']]) 
                ? $payment_method_map[$checkout_info['payment']] 
                : $checkout_info['payment'];

            $transaction_stmt = $connect->prepare("INSERT INTO transaction (user_id, order_id, full_name, shipping_address, payment_method, total_amount, transaction_date, status) VALUES (?, ?, ?, ?, ?, ?, NOW(), 'completed')");

            $transaction_ids = [];
            $primary_transaction_id = null;

            foreach ($order_ids as $index => $order_id) {
                $item_total = $cart[$index]['item_total'] ?? ($cart[$index]['original_price'] * $cart[$index]['quantity']);
                
                $transaction_stmt->bind_param("iisssd", 
                    $user_id,
                    $order_id,
                    $checkout_info['name'], 
                    $checkout_info['address'], 
                    $payment_method, 
                    $item_total
                );

                if (!$transaction_stmt->execute()) {
                    throw new Exception("Failed to insert transaction record for order ID: " . $order_id);
                }

                $transaction_id = $connect->insert_id;
                $transaction_ids[] = $transaction_id;
                
                if ($primary_transaction_id === null) {
                    $primary_transaction_id = $transaction_id;
                }
            }
 
            $summary_stmt = $connect->prepare("INSERT INTO transaction (user_id, order_id, full_name, shipping_address, payment_method, total_amount, transaction_date, status) VALUES (?, NULL, ?, ?, ?, ?, NOW(), 'completed')");
            $summary_stmt->bind_param("isssd", 
                $user_id,
                $checkout_info['name'], 
                $checkout_info['address'], 
                $payment_method, 
                $total_amount
            );

            if (!$summary_stmt->execute()) {
                throw new Exception("Failed to insert summary transaction record");
            }

            $summary_transaction_id = $connect->insert_id;

            $connect->commit();

            echo json_encode([
                'type' => 'success',
                'message' => 'Order placed successfully',
                'data' => [
                    'transaction_id' => $primary_transaction_id,
                    'primary_transaction_id' => $primary_transaction_id,
                    'summary_transaction_id' => $summary_transaction_id,
                    'order_ids' => $order_ids,
                    'transaction_ids' => $transaction_ids,
                    'total_amount' => floatval($total_amount),
                    'items_count' => count($cart),
                    'status' => 'completed',
                    'timestamp' => date('Y-m-d H:i:s'),
                    'clear_cache' => true
                ]
            ]);
                
            } catch (Exception $e) {
                $connect->rollback();
                echo json_encode([
                    'type' => 'error',
                    'message' => 'Failed to place order: ' . $e->getMessage()
                ]);
                return;

        } catch (Exception $e) {
            $connect->rollback();
            
            echo json_encode([
                'type' => 'error',
                'message' => 'Failed to place order: ' . $e->getMessage()
            ]);
        }

    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Server error: ' . $e->getMessage()
        ]);
    }
}

function getUserOrders() {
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

        $stmt = $connect->prepare("
            SELECT o.*, t.transaction_id, t.total_amount, t.status as transaction_status, 
                   t.payment_method, t.full_name, t.shipping_address
            FROM orders o 
            LEFT JOIN transaction t ON o.order_id = t.order_id 
            WHERE o.username = ? 
            ORDER BY o.order_date DESC
        ");
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $orders = [];
        while ($row = $result->fetch_assoc()) {
            $orders[] = $row;
        }

        echo json_encode([
            'type' => 'success',
            'data' => $orders
        ]);

    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Failed to fetch orders: ' . $e->getMessage()
        ]);
    }
}

function getUserTransactions() {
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

        $stmt = $connect->prepare("
            SELECT t.*, o.product_name, o.quantity, o.order_date
            FROM transaction t 
            JOIN users u ON t.user_id = u.user_id 
            LEFT JOIN orders o ON t.order_id = o.order_id
            WHERE u.username = ? 
            ORDER BY t.transaction_date DESC
        ");
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $transactions = [];
        while ($row = $result->fetch_assoc()) {
            $transactions[] = $row;
        }

        echo json_encode([
            'type' => 'success',
            'data' => $transactions
        ]);

    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Failed to fetch transactions: ' . $e->getMessage()
        ]);
    }
}

function getOrderDetails() {
    global $connect;
    
    try {
        $transaction_id = isset($_GET['transaction_id']) ? $_GET['transaction_id'] : '';
        
        if (empty($transaction_id)) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Transaction ID is required'
            ]);
            return;
        }

        $stmt = $connect->prepare("
            SELECT t.*, u.username, u.email, o.product_name, o.quantity, o.order_date, o.order_id
            FROM transaction t 
            JOIN users u ON t.user_id = u.user_id 
            LEFT JOIN orders o ON t.order_id = o.order_id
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

        $transaction_data = $result->fetch_assoc();

        $stmt = $connect->prepare("
            SELECT t.*, o.product_name, o.quantity, o.order_date, o.order_id
            FROM transaction t 
            LEFT JOIN orders o ON t.order_id = o.order_id
            WHERE t.user_id = ? 
            AND t.full_name = ?
            AND t.shipping_address = ?
            AND t.payment_method = ?
            AND t.transaction_date >= DATE_SUB(?, INTERVAL 2 MINUTE) 
            AND t.transaction_date <= DATE_ADD(?, INTERVAL 2 MINUTE)
            ORDER BY t.transaction_date DESC
        ");
        
        $stmt->bind_param("isssss", 
            $transaction_data['user_id'],
            $transaction_data['full_name'],
            $transaction_data['shipping_address'],
            $transaction_data['payment_method'],
            $transaction_data['transaction_date'],
            $transaction_data['transaction_date']
        );
        $stmt->execute();
        $related_transactions_result = $stmt->get_result();
        
        $related_transactions = [];
        while ($row = $related_transactions_result->fetch_assoc()) {
            $related_transactions[] = $row;
        }

        echo json_encode([
            'type' => 'success',
            'data' => [
                'transaction' => $transaction_data,
                'related_transactions' => $related_transactions,
                'total_items' => count($related_transactions)
            ]
        ]);

    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Failed to fetch order details: ' . $e->getMessage()
        ]);
    }
}
?>