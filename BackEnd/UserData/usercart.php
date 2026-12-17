<?php
include '../config/db.php';
include '../header.php';

header('Content-Type: application/json');

$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'addToCart':
        addToCart();
        break;
    case 'getCart':
        getCart();
        break;
    case 'updateCartItem':
        updateCartItem();
        break;
    case 'removeFromCart':
        removeFromCart();
        break;
    case 'clearCart':
        clearCart();
        break;
    case 'getCartSummary':
        getCartSummary();
        break;
    default:
        echo json_encode([
            'type' => 'error',
            'message' => 'Invalid action'
        ]);
        break;
}

function addToCart() {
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
        
        $username = isset($input['username']) ? $input['username'] : '';
        $product_name = isset($input['product_name']) ? $input['product_name'] : '';
        $quantity = isset($input['quantity']) ? intval($input['quantity']) : 1;
        
        if (empty($username) || empty($product_name)) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Username and product name are required'
            ]);
            return;
        }
        
        $productQuery = "SELECT product_id, name, price, stock FROM products WHERE name = ?";
        $productStmt = $connect->prepare($productQuery);
        $productStmt->bind_param("s", $product_name);
        $productStmt->execute();
        $productResult = $productStmt->get_result();
        
        if ($productResult->num_rows === 0) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Product not found'
            ]);
            return;
        }
        
        $product = $productResult->fetch_assoc();
        
        if ($product['stock'] < $quantity) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Insufficient stock. Available: ' . $product['stock']
            ]);
            return;
        }
        
        $checkQuery = "SELECT order_id, quantity FROM orders WHERE username = ? AND product_name = ?";
        $checkStmt = $connect->prepare($checkQuery);
        $checkStmt->bind_param("ss", $username, $product_name);
        $checkStmt->execute();
        $checkResult = $checkStmt->get_result();
        
        if ($checkResult->num_rows > 0) {
            $existingItem = $checkResult->fetch_assoc();
            $newQuantity = $existingItem['quantity'] + $quantity;
            
            if ($newQuantity > $product['stock']) {
                echo json_encode([
                    'type' => 'error',
                    'message' => 'Cannot add more items. Total would exceed available stock (' . $product['stock'] . ')'
                ]);
                return;
            }
            
            $updateQuery = "UPDATE orders SET quantity = ?, order_date = CURRENT_TIMESTAMP WHERE order_id = ?";
            $updateStmt = $connect->prepare($updateQuery);
            $updateStmt->bind_param("ii", $newQuantity, $existingItem['order_id']);
            
            if ($updateStmt->execute()) {
                echo json_encode([
                    'type' => 'success',
                    'message' => 'Cart updated successfully',
                    'order_id' => $existingItem['order_id'],
                    'quantity' => $newQuantity
                ]);
            } else {
                echo json_encode([
                    'type' => 'error',
                    'message' => 'Failed to update cart: ' . $connect->error
                ]);
            }
        } else {
            $insertQuery = "INSERT INTO orders (username, product_name, quantity, order_date) VALUES (?, ?, ?, CURRENT_TIMESTAMP)";
            $insertStmt = $connect->prepare($insertQuery);
            $insertStmt->bind_param("ssi", $username, $product_name, $quantity);
            
            if ($insertStmt->execute()) {
                echo json_encode([
                    'type' => 'success',
                    'message' => 'Product added to cart successfully',
                    'order_id' => $connect->insert_id,
                    'quantity' => $quantity
                ]);
            } else {
                echo json_encode([
                    'type' => 'error',
                    'message' => 'Failed to add to cart: ' . $connect->error
                ]);
            }
        }
        
    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Server error: ' . $e->getMessage()
        ]);
    }
}

function getCart() {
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
        
        $query = "SELECT 
                    o.order_id,
                    o.username,
                    o.product_name as name,
                    o.quantity,
                    o.order_date,
                    p.product_id,
                    p.category,
                    p.brand,
                    p.description,
                    p.price,
                    p.stock,
                    p.product_image
                  FROM orders o 
                  LEFT JOIN products p ON o.product_name = p.name 
                  WHERE o.username = ? 
                  ORDER BY o.order_date DESC";
        
        $stmt = $connect->prepare($query);
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $cartItems = [];
        $totalAmount = 0;
        $totalItems = 0;
        
        while ($row = $result->fetch_assoc()) {
            $discounts = getApplicableDiscounts($row['category'], $row['brand'], $row['name'], $row['quantity']);
            
            $row['discounts'] = $discounts;
            
            $itemTotal = $row['price'] * $row['quantity'];
            $totalAmount += $itemTotal;
            $totalItems += $row['quantity'];
            
            $row['product_image'] = formatImagePath($row['product_image']);
            $row['item_total'] = $itemTotal;
            
            $cartItems[] = $row;
        }
        
        echo json_encode([
            'type' => 'success',
            'cart' => $cartItems,
            'summary' => [
                'total_items' => $totalItems,
                'total_amount' => $totalAmount,
                'item_count' => count($cartItems)
            ]
        ]);
        
    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Failed to fetch cart: ' . $e->getMessage()
        ]);
    }
}

function getApplicableDiscounts($category, $brand, $productName, $quantity) {
    global $connect;
    
    try {
        $query = "SELECT id, name, discount_type, value, min_order, applies_to 
                  FROM discount_rules 
                  WHERE applies_to IN ('all', ?, ?, ?) 
                  AND min_order <= ?
                  ORDER BY value DESC";
        
        $stmt = $connect->prepare($query);
        $stmt->bind_param("sssi", $category, $brand, $productName, $quantity);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $discounts = [];
        while ($row = $result->fetch_assoc()) {
            $row['min_order'] = intval($row['min_order']);
            $row['value'] = floatval($row['value']);
            $discounts[] = $row;
        }
        
        return $discounts;
        
    } catch (Exception $e) {
        error_log('Error fetching discounts: ' . $e->getMessage());
        return [];
    }
}

function updateCartItem() {
    global $connect;
    
    try {
        $order_id = isset($_GET['order_id']) ? intval($_GET['order_id']) : 0;
        $quantity = isset($_GET['quantity']) ? intval($_GET['quantity']) : 0;
        
        if ($order_id <= 0 || $quantity <= 0) {
            $input = json_decode(file_get_contents('php://input'), true);
            if ($input) {
                $order_id = isset($input['order_id']) ? intval($input['order_id']) : $order_id;
                $quantity = isset($input['quantity']) ? intval($input['quantity']) : $quantity;
            }
        }
        
        if ($order_id <= 0 || $quantity <= 0) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Invalid order ID or quantity'
            ]);
            return;
        }
        
        $checkQuery = "SELECT o.product_name, p.stock, p.price, p.category, p.brand, p.name
                       FROM orders o 
                       LEFT JOIN products p ON o.product_name = p.name 
                       WHERE o.order_id = ?";
        $checkStmt = $connect->prepare($checkQuery);
        $checkStmt->bind_param("i", $order_id);
        $checkStmt->execute();
        $checkResult = $checkStmt->get_result();
        
        if ($checkResult->num_rows === 0) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Cart item not found'
            ]);
            return;
        }
        
        $orderData = $checkResult->fetch_assoc();
        
        if ($quantity > $orderData['stock']) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Insufficient stock. Available: ' . $orderData['stock']
            ]);
            return;
        }
        
        $updateQuery = "UPDATE orders SET quantity = ?, order_date = CURRENT_TIMESTAMP WHERE order_id = ?";
        $updateStmt = $connect->prepare($updateQuery);
        $updateStmt->bind_param("ii", $quantity, $order_id);
        
        if ($updateStmt->execute()) {
            $discounts = getApplicableDiscounts($orderData['category'], $orderData['brand'], $orderData['name'], $quantity);
            
            echo json_encode([
                'type' => 'success',
                'message' => 'Cart item updated successfully',
                'order_id' => $order_id,
                'quantity' => $quantity,
                'item_total' => $orderData['price'] * $quantity,
                'discounts' => $discounts
            ]);
        } else {
            echo json_encode([
                'type' => 'error',
                'message' => 'Failed to update cart item: ' . $connect->error
            ]);
        }
        
    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Server error: ' . $e->getMessage()
        ]);
    }
}

function removeFromCart() {
    global $connect;
    
    try {
        $order_id = isset($_GET['order_id']) ? intval($_GET['order_id']) : 0;
        
        if ($order_id <= 0) {
            $input = json_decode(file_get_contents('php://input'), true);
            $order_id = isset($input['order_id']) ? intval($input['order_id']) : 0;
        }
        
        if ($order_id <= 0) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Invalid order ID'
            ]);
            return;
        }
        
        $deleteQuery = "DELETE FROM orders WHERE order_id = ?";
        $deleteStmt = $connect->prepare($deleteQuery);
        $deleteStmt->bind_param("i", $order_id);
        
        if ($deleteStmt->execute()) {
            if ($deleteStmt->affected_rows > 0) {
                echo json_encode([
                    'type' => 'success',
                    'message' => 'Item removed from cart successfully',
                    'order_id' => $order_id,
                    'action' => 'item_removed'
                ]);
            } else {
                echo json_encode([
                    'type' => 'error',
                    'message' => 'Cart item not found'
                ]);
            }
        } else {
            echo json_encode([
                'type' => 'error',
                'message' => 'Failed to remove item: ' . $connect->error
            ]);
        }
        
    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Server error: ' . $e->getMessage()
        ]);
    }
}

function clearCart() {
    global $connect;
    
    try {
        $username = isset($_GET['username']) ? $_GET['username'] : '';
        
        if (empty($username)) {
            $input = json_decode(file_get_contents('php://input'), true);
            $username = isset($input['username']) ? $input['username'] : '';
        }
        
        if (empty($username)) {
            echo json_encode([
                'type' => 'error',
                'message' => 'Username is required'
            ]);
            return;
        }
        
        $deleteQuery = "DELETE FROM orders WHERE username = ?";
        $deleteStmt = $connect->prepare($deleteQuery);
        $deleteStmt->bind_param("s", $username);
        
        if ($deleteStmt->execute()) {
            echo json_encode([
                'type' => 'success',
                'message' => 'Cart cleared successfully',
                'items_removed' => $deleteStmt->affected_rows,
                'username' => $username,
                'action' => 'cart_cleared'
            ]);
        } else {
            echo json_encode([
                'type' => 'error',
                'message' => 'Failed to clear cart: ' . $connect->error
            ]);
        }
        
    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Server error: ' . $e->getMessage()
        ]);
    }
}

function getCartSummary() {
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
        
        $query = "SELECT 
                    o.order_id,
                    o.quantity,
                    p.price,
                    p.category,
                    p.brand,
                    p.name,
                    COUNT(*) OVER() as item_count,
                    SUM(o.quantity) OVER() as total_items
                  FROM orders o 
                  LEFT JOIN products p ON o.product_name = p.name 
                  WHERE o.username = ?";
        
        $stmt = $connect->prepare($query);
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $totalAmount = 0;
        $totalSavings = 0;
        $itemCount = 0;
        $totalItems = 0;
        
        while ($row = $result->fetch_assoc()) {
            $itemCount = intval($row['item_count']);
            $totalItems = intval($row['total_items']);
            
            $discounts = getApplicableDiscounts($row['category'], $row['brand'], $row['name'], $row['quantity']);
            
            $basePrice = floatval($row['price']);
            $quantity = intval($row['quantity']);
            $bestSavings = 0;
            
            foreach ($discounts as $discount) {
                if ($quantity >= $discount['min_order']) {
                    $savings = 0;
                    if ($discount['discount_type'] === 'percentage') {
                        $savings = ($basePrice * $discount['value']) / 100;
                    } elseif ($discount['discount_type'] === 'fixed') {
                        $savings = min($discount['value'], $basePrice);
                    }
                    $bestSavings = max($bestSavings, $savings);
                }
            }
            
            $discountedPrice = $basePrice - $bestSavings;
            $itemTotal = $discountedPrice * $quantity;
            $itemSavings = $bestSavings * $quantity;
            
            $totalAmount += $itemTotal;
            $totalSavings += $itemSavings;
        }
        
        echo json_encode([
            'type' => 'success',
            'summary' => [
                'item_count' => $itemCount,
                'total_items' => $totalItems,
                'total_amount' => $totalAmount,
                'total_savings' => $totalSavings
            ]
        ]);
        
    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Failed to fetch cart summary: ' . $e->getMessage()
        ]);
    }
}

function formatImagePath($imagePath) {
    if (empty($imagePath)) {
        return null;
    }
    
    if (strpos($imagePath, 'http') === 0) {
        return $imagePath;
    }
    
    return $imagePath;
}
?>