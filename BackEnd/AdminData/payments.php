<?php

include '../config/db.php'; 
include '../header.php';

header('Content-Type: application/json');

$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'get_payments':
        getPayments();
        break;
    case 'search_payments':
        searchPayments();
        break;
    case 'get_payment_details':
        getPaymentDetails();
        break;
    case 'process_refund':
        processRefund();
        break;
    case 'get_gateway_config':
        getGatewayConfig();
        break;
    case 'update_gateway_config':
        updateGatewayConfig();
        break;
    default:
        echo json_encode([
            'status' => 'error',
            'message' => 'Invalid action'
        ]);
        break;
}

function getPayments()
{
    global $connect;
    
    $page = isset($_GET['page']) ? intval($_GET['page']) : 1;
    $limit = 10;
    $offset = ($page - 1) * $limit;
    
    // Get total count
    $countStmt = $connect->prepare("SELECT COUNT(*) as total FROM payments");
    $countStmt->execute();
    $total = $countStmt->get_result()->fetch_assoc()['total'];
    $countStmt->close();
    
    // Get paginated payments
    $stmt = $connect->prepare("
        SELECT p.payment_id, p.order_id, p.customer_name, p.amount, p.currency, 
               p.payment_method, p.status, p.transaction_id, p.created_at,
               u.email as customer_email
        FROM payments p
        LEFT JOIN users u ON p.customer_id = u.user_id
        ORDER BY p.created_at DESC
        LIMIT ? OFFSET ?
    ");
    $stmt->bind_param("ii", $limit, $offset);
    $stmt->execute();
    $result = $stmt->get_result();
    $stmt->close();
    
    $payments = [];
    while ($row = $result->fetch_assoc()) {
        $payments[] = $row;
    }
    
    echo json_encode([
        'status' => 'success',
        'data' => $payments,
        'total' => $total,
        'page' => $page,
        'total_pages' => ceil($total / $limit)
    ]);
}

function searchPayments()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['query'])) {
        echo json_encode(['status' => 'error', 'message' => 'Search query missing']);
        return;
    }
    
    $query = "%" . $data['query'] . "%";
    $page = isset($data['page']) ? intval($data['page']) : 1;
    $limit = 10;
    $offset = ($page - 1) * $limit;
    
    // Get total count
    $countStmt = $connect->prepare("
        SELECT COUNT(*) as total 
        FROM payments
        WHERE payment_id LIKE ? 
        OR order_id LIKE ? 
        OR customer_name LIKE ? 
        OR transaction_id LIKE ?
    ");
    $countStmt->bind_param("ssss", $query, $query, $query, $query);
    $countStmt->execute();
    $total = $countStmt->get_result()->fetch_assoc()['total'];
    $countStmt->close();
    
    // Get paginated results
    $stmt = $connect->prepare("
        SELECT p.payment_id, p.order_id, p.customer_name, p.amount, p.currency, 
               p.payment_method, p.status, p.transaction_id, p.created_at,
               u.email as customer_email
        FROM payments p
        LEFT JOIN users u ON p.customer_id = u.user_id
        WHERE p.payment_id LIKE ? 
        OR p.order_id LIKE ? 
        OR p.customer_name LIKE ? 
        OR p.transaction_id LIKE ?
        ORDER BY p.created_at DESC
        LIMIT ? OFFSET ?
    ");
    $stmt->bind_param("ssssii", $query, $query, $query, $query, $limit, $offset);
    $stmt->execute();
    $result = $stmt->get_result();
    $stmt->close();
    
    $payments = [];
    while ($row = $result->fetch_assoc()) {
        $payments[] = $row;
    }
    
    echo json_encode([
        'status' => 'success',
        'data' => $payments,
        'total' => $total,
        'page' => $page,
        'total_pages' => ceil($total / $limit)
    ]);
}

function getPaymentDetails()
{
    global $connect;
    
    if (!isset($_GET['payment_id'])) {
        echo json_encode(['status' => 'error', 'message' => 'Payment ID required']);
        return;
    }
    
    $paymentId = $_GET['payment_id'];
    
    $stmt = $connect->prepare("
        SELECT p.*, u.email as customer_email, u.phone as customer_phone,
               o.total_amount as order_amount, o.items as order_items
        FROM payments p
        LEFT JOIN users u ON p.customer_id = u.user_id
        LEFT JOIN orders o ON p.order_id = o.order_id
        WHERE p.payment_id = ?
    ");
    $stmt->bind_param("s", $paymentId);
    $stmt->execute();
    $result = $stmt->get_result();
    $stmt->close();
    
    if ($result->num_rows === 0) {
        echo json_encode(['status' => 'error', 'message' => 'Payment not found']);
        return;
    }
    
    $payment = $result->fetch_assoc();
    
    // Add refund history if available
    $refundStmt = $connect->prepare("
        SELECT * FROM payment_refunds 
        WHERE payment_id = ?
        ORDER BY created_at DESC
    ");
    $refundStmt->bind_param("s", $paymentId);
    $refundStmt->execute();
    $refundResult = $refundStmt->get_result();
    $refundStmt->close();
    
    $refunds = [];
    while ($row = $refundResult->fetch_assoc()) {
        $refunds[] = $row;
    }
    
    $payment['refunds'] = $refunds;
    
    echo json_encode([
        'status' => 'success',
        'data' => $payment
    ]);
}

function processRefund()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['payment_id'], $data['amount'], $data['reason'])) {
        echo json_encode(['status' => 'error', 'message' => 'Missing required fields']);
        return;
    }
    
    // Start transaction
    $connect->begin_transaction();
    
    try {
        // 1. Get payment details
        $stmt = $connect->prepare("
            SELECT amount, currency, status, payment_method 
            FROM payments 
            WHERE payment_id = ? FOR UPDATE
        ");
        $stmt->bind_param("s", $data['payment_id']);
        $stmt->execute();
        $result = $stmt->get_result();
        $stmt->close();
        
        if ($result->num_rows === 0) {
            throw new Exception("Payment not found");
        }
        
        $payment = $result->fetch_assoc();
        
        // 2. Validate refund
        if ($payment['status'] !== 'completed') {
            throw new Exception("Only completed payments can be refunded");
        }
        
        if ($data['amount'] > $payment['amount']) {
            throw new Exception("Refund amount cannot exceed original payment");
        }
        
        // 3. Process refund (this would integrate with actual payment gateway in production)
        $refundId = 'REF-' . uniqid();
        
        // 4. Update payment status if full refund
        $newStatus = $payment['status'];
        if ($data['amount'] == $payment['amount']) {
            $newStatus = 'refunded';
            
            $updateStmt = $connect->prepare("
                UPDATE payments 
                SET status = ? 
                WHERE payment_id = ?
            ");
            $updateStmt->bind_param("ss", $newStatus, $data['payment_id']);
            $updateStmt->execute();
            $updateStmt->close();
        }
        
        // 5. Record refund
        $refundStmt = $connect->prepare("
            INSERT INTO payment_refunds (
                refund_id, payment_id, amount, currency, 
                reason, status, processed_by, payment_method
            ) VALUES (?, ?, ?, ?, ?, 'completed', ?, ?)
        ");
        $adminId = isset($_SESSION['user_id']) ? $_SESSION['user_id'] : null;
        $refundStmt->bind_param(
            "ssdssss", 
            $refundId, 
            $data['payment_id'], 
            $data['amount'], 
            $payment['currency'],
            $data['reason'],
            $adminId,
            $payment['payment_method']
        );
        $refundStmt->execute();
        $refundStmt->close();
        
        $connect->commit();
        
        echo json_encode([
            'status' => 'success',
            'message' => 'Refund processed successfully',
            'refund_id' => $refundId,
            'new_payment_status' => $newStatus
        ]);
        
    } catch (Exception $e) {
        $connect->rollback();
        echo json_encode([
            'status' => 'error',
            'message' => $e->getMessage()
        ]);
    }
}

function getGatewayConfig()
{
    global $connect;
    
    $stmt = $connect->prepare("
        SELECT gateway_name, is_enabled, config_data 
        FROM payment_gateways
    ");
    $stmt->execute();
    $result = $stmt->get_result();
    $stmt->close();
    
    $config = [
        'paypal' => ['enabled' => false, 'clientId' => ''],
        'stripe' => ['enabled' => false, 'publishableKey' => ''],
        'crypto' => ['enabled' => false, 'currencies' => []]
    ];
    
    while ($row = $result->fetch_assoc()) {
        $gatewayName = strtolower($row['gateway_name']);
        $configData = json_decode($row['config_data'], true);
        
        if ($gatewayName === 'paypal') {
            $config['paypal'] = [
                'enabled' => (bool)$row['is_enabled'],
                'clientId' => $configData['client_id'] ?? ''
            ];
        } elseif ($gatewayName === 'stripe') {
            $config['stripe'] = [
                'enabled' => (bool)$row['is_enabled'],
                'publishableKey' => $configData['publishable_key'] ?? ''
            ];
        } elseif ($gatewayName === 'crypto') {
            $config['crypto'] = [
                'enabled' => (bool)$row['is_enabled'],
                'currencies' => $configData['currencies'] ?? []
            ];
        }
    }
    
    echo json_encode([
        'status' => 'success',
        'data' => $config
    ]);
}

function updateGatewayConfig()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['gateway'], $data['config'])) {
        echo json_encode(['status' => 'error', 'message' => 'Invalid input']);
        return;
    }
    
    $gateway = strtolower($data['gateway']);
    $config = $data['config'];
    $isEnabled = $config['enabled'] ? 1 : 0;
    
    // Start transaction
    $connect->begin_transaction();
    
    try {
        // Prepare config data based on gateway
        $configData = [];
        
        if ($gateway === 'paypal') {
            $configData = ['client_id' => $config['clientId'] ?? ''];
        } elseif ($gateway === 'stripe') {
            $configData = ['publishable_key' => $config['publishableKey'] ?? ''];
        } elseif ($gateway === 'crypto') {
            $configData = ['currencies' => $config['currencies'] ?? []];
        } else {
            throw new Exception("Invalid gateway specified");
        }
        
        $configJson = json_encode($configData);
        
        // Check if gateway exists
        $checkStmt = $connect->prepare("
            SELECT COUNT(*) as count 
            FROM payment_gateways 
            WHERE gateway_name = ?
        ");
        $checkStmt->bind_param("s", $gateway);
        $checkStmt->execute();
        $exists = $checkStmt->get_result()->fetch_assoc()['count'] > 0;
        $checkStmt->close();
        
        if ($exists) {
            // Update existing gateway
            $stmt = $connect->prepare("
                UPDATE payment_gateways 
                SET is_enabled = ?, config_data = ? 
                WHERE gateway_name = ?
            ");
            $stmt->bind_param("iss", $isEnabled, $configJson, $gateway);
        } else {
            // Insert new gateway
            $stmt = $connect->prepare("
                INSERT INTO payment_gateways (gateway_name, is_enabled, config_data)
                VALUES (?, ?, ?)
            ");
            $stmt->bind_param("sis", $gateway, $isEnabled, $configJson);
        }
        
        if (!$stmt->execute()) {
            throw new Exception("Failed to update gateway configuration");
        }
        
        $stmt->close();
        $connect->commit();
        
        echo json_encode([
            'status' => 'success',
            'message' => 'Gateway configuration updated'
        ]);
        
    } catch (Exception $e) {
        $connect->rollback();
        echo json_encode([
            'status' => 'error',
            'message' => $e->getMessage()
        ]);
    }
}

?>