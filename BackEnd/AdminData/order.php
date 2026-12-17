<?php

include '../config/db.php'; 
include '../header.php';

header('Content-Type: application/json');
 
$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'search':
        searchOrders();
        break;
    case 'read':
        readOrders();
        break;
    case 'update':
        updateOrder();
        break;
    case 'delete':
        deleteOrder();
        break;
    default:
        echo json_encode([
            'type' => 'error',
            'message' => 'Invalid action'
        ]);
        break;
}

function searchOrders()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);

    if (isset($data['query'])) {
        $query = "%" . $data['query'] . "%";

        $stmt = $connect->prepare("
            SELECT o.order_id, o.username, o.product_name, o.quantity, o.order_date 
            FROM orders o
            WHERE o.order_id LIKE ? 
            OR o.username LIKE ? 
            OR o.product_name LIKE ?
            ORDER BY o.order_id ASC
        ");
        
        $stmt->bind_param("sss", $query, $query, $query);
        $stmt->execute();
        $result = $stmt->get_result();
        $stmt->close();

        $orders = [];
        while ($row = $result->fetch_assoc()) {
            $orders[] = $row;
        }

        echo json_encode($orders);
    } else {
        echo json_encode(['type' => 'error', 'message' => 'Search query missing']);
    }
}

function readOrders() 
{
    global $connect;

    $stmt = $connect->prepare("
        SELECT o.order_id, o.username, o.product_name, o.quantity, o.order_date 
        FROM orders o
        ORDER BY o.order_id
    ");
    $stmt->execute();
    $result = $stmt->get_result();
    $stmt->close();

    $data = [];
    while ($order = $result->fetch_assoc()) {
        $data[] = $order;
    }

    echo json_encode($data);
}

function updateOrder()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);

    if (isset($data['order_id'], $data['username'], $data['product_name'], $data['quantity'])) {
        $order_id = (int)$data['order_id'];
        $username = $data['username'];
        $product_name = $data['product_name'];
        $new_quantity = (int)$data['quantity'];

        $stmt = $connect->prepare("SELECT * FROM users WHERE username = ?");
        $stmt->bind_param("s", $username);
        $stmt->execute();
        if ($stmt->get_result()->num_rows === 0) {
            echo json_encode(['type' => 'error', 'message' => 'Username does not exist']);
            $stmt->close();
            return;
        }
        $stmt->close();

        $stmt = $connect->prepare("SELECT product_name, quantity FROM orders WHERE order_id = ?");
        $stmt->bind_param("i", $order_id);
        $stmt->execute();
        $result = $stmt->get_result();
        if ($result->num_rows === 0) {
            echo json_encode(['type' => 'error', 'message' => 'Order not found']);
            $stmt->close();
            return;
        }
        $currentOrder = $result->fetch_assoc();
        $old_product_name = $currentOrder['product_name'];
        $old_quantity = (int)$currentOrder['quantity'];
        $stmt->close();

        if ($old_product_name !== $product_name || $old_quantity !== $new_quantity) {
            $stmt = $connect->prepare("UPDATE products SET stock = stock + ? WHERE name = ?");
            $stmt->bind_param("is", $old_quantity, $old_product_name);
            $stmt->execute();
            $stmt->close();

            $stmt = $connect->prepare("SELECT stock FROM products WHERE name = ?");
            $stmt->bind_param("s", $product_name);
            $stmt->execute();
            $productResult = $stmt->get_result();
            if ($productResult->num_rows === 0) {
                $stmt2 = $connect->prepare("UPDATE products SET stock = stock - ? WHERE name = ?");
                $stmt2->bind_param("is", $old_quantity, $old_product_name);
                $stmt2->execute();
                $stmt2->close();
                
                echo json_encode(['type' => 'error', 'message' => 'New product does not exist']);
                $stmt->close();
                return;
            }
            $product = $productResult->fetch_assoc();
            $availableStock = (int)$product['stock'];
            $stmt->close();

            if ($new_quantity > $availableStock) {
                $stmt2 = $connect->prepare("UPDATE products SET stock = stock - ? WHERE name = ?");
                $stmt2->bind_param("is", $old_quantity, $old_product_name);
                $stmt2->execute();
                $stmt2->close();
                
                echo json_encode(['type' => 'error', 'message' => 'Not enough stock for the new product/quantity']);
                return;
            }

            $stmt = $connect->prepare("UPDATE products SET stock = stock - ? WHERE name = ?");
            $stmt->bind_param("is", $new_quantity, $product_name);
            $stmt->execute();
            $stmt->close();
        }

        $stmt = $connect->prepare("
            UPDATE orders 
            SET username = ?, product_name = ?, quantity = ?
            WHERE order_id = ?
        ");
        $stmt->bind_param("ssii", $username, $product_name, $new_quantity, $order_id);

        if ($stmt->execute()) {
            echo json_encode(['type' => 'success', 'message' => 'Order updated successfully']);
        } else {
            echo json_encode(['type' => 'error', 'message' => 'Failed to update order']);
        }

        $stmt->close();
    } else {
        echo json_encode(['type' => 'error', 'message' => 'Invalid input']);
    }
}

function deleteOrder()
{
    global $connect;
    $data = json_decode(file_get_contents("php://input"), true);

    if (isset($data["order_id"])) {
        $order_id = (int)$data["order_id"];

        $stmt = $connect->prepare("SELECT product_name, quantity FROM orders WHERE order_id = ?");
        $stmt->bind_param("i", $order_id);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows === 0) {
            echo json_encode(['type' => 'error', 'message' => 'Order not found']);
            $stmt->close();
            return;
        }

        $order = $result->fetch_assoc();
        $product_name = $order['product_name'];
        $quantity = (int)$order['quantity'];
        $stmt->close();

        $stmt = $connect->prepare("UPDATE products SET stock = stock + ? WHERE name = ?");
        $stmt->bind_param("is", $quantity, $product_name);
        $stmt->execute();
        $stmt->close();

        $stmt = $connect->prepare("DELETE FROM orders WHERE order_id = ?");
        $stmt->bind_param("i", $order_id);

        if ($stmt->execute()) {
            echo json_encode(['type' => 'success', 'message' => 'Order deleted and stock restored']);
        } else {
            echo json_encode(['type' => 'error', 'message' => 'Failed to delete order']);
        }

        $stmt->close();
    } else {
        echo json_encode(['type' => 'error', 'message' => 'Invalid input']);
    }
}

?>