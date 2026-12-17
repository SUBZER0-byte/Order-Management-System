<?php

include '../config/db.php'; 
include '../header.php';

header('Content-Type: application/json');
 
$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'search':
        searchTransactions();
        break;
    case 'read':
        readTransactions();
        break;
    case 'create':
        createTransaction();
        break;
    case 'update':
        updateTransaction();
        break;
    case 'delete':
        deleteTransaction();
        break;
    default:
        echo json_encode([
            'type' => 'error',
            'message' => 'Invalid action'
        ]);
        break;
}

function searchTransactions()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);

    if (isset($data['query'])) {
        $query = "%" . $data['query'] . "%";

        $stmt = $connect->prepare("
            SELECT t.transaction_id, u.username, t.order_id, t.full_name, t.shipping_address, 
                   t.payment_method, t.total_amount, t.transaction_date, t.status 
            FROM transaction t
            INNER JOIN users u ON t.user_id = u.user_id
            WHERE t.transaction_id LIKE ? 
            OR u.username LIKE ? 
            OR t.full_name LIKE ?
            OR t.payment_method LIKE ?
            OR t.status LIKE ?
            OR t.order_id LIKE ?
            ORDER BY t.transaction_id DESC
        ");
        
        $stmt->bind_param("ssssss", $query, $query, $query, $query, $query, $query);
        $stmt->execute();
        $result = $stmt->get_result();
        $stmt->close();

        $transactions = [];
        while ($row = $result->fetch_assoc()) {
            $transactions[] = $row;
        }

        echo json_encode($transactions);
    } else {
        echo json_encode(['type' => 'error', 'message' => 'Search query missing']);
    }
}

function readTransactions() 
{
    global $connect;

    $stmt = $connect->prepare("
        SELECT t.transaction_id, u.username, t.order_id, t.full_name, t.shipping_address, 
               t.payment_method, t.total_amount, t.transaction_date, t.status 
        FROM transaction t
        INNER JOIN users u ON t.user_id = u.user_id
        ORDER BY t.transaction_id DESC
    ");
    $stmt->execute();
    $result = $stmt->get_result();
    $stmt->close();

    $data = [];
    while ($transaction = $result->fetch_assoc()) {
        $data[] = $transaction;
    }

    echo json_encode($data);
}

function createTransaction()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);

    if (isset($data['username'], $data['full_name'], $data['shipping_address'], 
              $data['payment_method'], $data['total_amount'], $data['status'])) {
        
        $username = $data['username'];
        $full_name = $data['full_name'];
        $shipping_address = $data['shipping_address'];
        $payment_method = $data['payment_method'];
        $total_amount = (float)$data['total_amount'];
        $status = $data['status'];
        $order_id = isset($data['order_id']) && !empty($data['order_id']) ? (int)$data['order_id'] : null;

        $stmt = $connect->prepare("SELECT user_id FROM users WHERE username = ?");
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $result = $stmt->get_result();
        if ($result->num_rows === 0) {
            echo json_encode(['type' => 'error', 'message' => 'Username does not exist']);
            $stmt->close();
            return;
        }
        $user = $result->fetch_assoc();
        $user_id = $user['user_id'];
        $stmt->close();

        $stmt = $connect->prepare("
            INSERT INTO transaction (user_id, order_id, full_name, shipping_address, payment_method, total_amount, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->bind_param("iisssds", $user_id, $order_id, $full_name, $shipping_address, $payment_method, $total_amount, $status);

        if ($stmt->execute()) {
            echo json_encode(['type' => 'success', 'message' => 'Transaction created successfully']);
        } else {
            echo json_encode(['type' => 'error', 'message' => 'Failed to create transaction']);
        }

        $stmt->close();
    } else {
        echo json_encode(['type' => 'error', 'message' => 'Invalid input']);
    }
}

function updateTransaction()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);

    if (isset($data['transaction_id'], $data['username'], $data['full_name'], 
              $data['shipping_address'], $data['payment_method'], $data['total_amount'], $data['status'])) {
        
        $transaction_id = (int)$data['transaction_id'];
        $username = $data['username'];
        $full_name = $data['full_name'];
        $shipping_address = $data['shipping_address'];
        $payment_method = $data['payment_method'];
        $total_amount = (float)$data['total_amount'];
        $status = $data['status'];
        $order_id = isset($data['order_id']) && !empty($data['order_id']) ? (int)$data['order_id'] : null;

        $stmt = $connect->prepare("SELECT user_id FROM users WHERE username = ?");
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $result = $stmt->get_result();
        if ($result->num_rows === 0) {
            echo json_encode(['type' => 'error', 'message' => 'Username does not exist']);
            $stmt->close();
            return;
        }
        $user = $result->fetch_assoc();
        $user_id = $user['user_id'];
        $stmt->close();

        $stmt = $connect->prepare("SELECT * FROM transaction WHERE transaction_id = ?");
        $stmt->bind_param("i", $transaction_id);
        $stmt->execute();
        $result = $stmt->get_result();
        if ($result->num_rows === 0) {
            echo json_encode(['type' => 'error', 'message' => 'Transaction not found']);
            $stmt->close();
            return;
        }
        $stmt->close();

        $stmt = $connect->prepare("
            UPDATE transaction 
            SET user_id = ?, order_id = ?, full_name = ?, shipping_address = ?, payment_method = ?, total_amount = ?, status = ?
            WHERE transaction_id = ?
        ");
        $stmt->bind_param("iisssdsi", $user_id, $order_id, $full_name, $shipping_address, $payment_method, $total_amount, $status, $transaction_id);

        if ($stmt->execute()) {
            echo json_encode(['type' => 'success', 'message' => 'Transaction updated successfully']);
        } else {
            echo json_encode(['type' => 'error', 'message' => 'Failed to update transaction']);
        }

        $stmt->close();
    } else {
        echo json_encode(['type' => 'error', 'message' => 'Invalid input']);
    }
}

function deleteTransaction()
{
    global $connect;
    $data = json_decode(file_get_contents("php://input"), true);

    if (isset($data["transaction_id"])) {
        $transaction_id = (int)$data["transaction_id"];

        $stmt = $connect->prepare("SELECT * FROM transaction WHERE transaction_id = ?");
        $stmt->bind_param("i", $transaction_id);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows === 0) {
            echo json_encode(['type' => 'error', 'message' => 'Transaction not found']);
            $stmt->close();
            return;
        }
        $stmt->close();

        $stmt = $connect->prepare("DELETE FROM transaction WHERE transaction_id = ?");
        $stmt->bind_param("i", $transaction_id);

        if ($stmt->execute()) {
            echo json_encode(['type' => 'success', 'message' => 'Transaction deleted successfully']);
        } else {
            echo json_encode(['type' => 'error', 'message' => 'Failed to delete transaction']);
        }

        $stmt->close();
    } else {
        echo json_encode(['type' => 'error', 'message' => 'Invalid input']);
    }
}

?>