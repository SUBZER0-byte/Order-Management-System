<?php
include '../config/db.php'; 
include '../header.php';

header('Content-Type: application/json');

// Add error reporting for debugging (remove in production)
error_reporting(E_ALL);
ini_set('display_errors', 1);

$action = isset($_GET['action']) ? $_GET['action'] : '';

try {
    switch ($action) {
        case 'search':
            searchProducts();
            break;    
        case 'read':
            readProducts();
            break;
        case 'insert':
            insertProduct();
            break;
        case 'update':
            updateProduct();
            break;
        case 'delete':
            deleteProduct();
            break;
        default:
            echo json_encode(['type' => 'error', 'message' => 'Invalid action']);
            break;
    }
} catch (Exception $e) {
    echo json_encode(['type' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
}

function searchProducts() {
    global $connect;
    
    try {
        if (!$connect) {
            throw new Exception('Database connection failed');
        }
        
        $query = isset($_GET['query']) ? trim($_GET['query']) : '';
        $stmt = $connect->prepare("SELECT * FROM products WHERE name LIKE ? OR brand LIKE ? OR category LIKE ? ORDER BY product_id");
        
        if (!$stmt) {
            throw new Exception('Prepare statement failed: ' . $connect->error);
        }
        
        $likeQuery = "%$query%";
        $stmt->bind_param('sss', $likeQuery, $likeQuery, $likeQuery);
        
        if (!$stmt->execute()) {
            throw new Exception('Execute failed: ' . $stmt->error);
        }
        
        $result = $stmt->get_result();
        $products = [];
        while ($row = $result->fetch_assoc()) {
            $products[] = $row;
        }
        
        echo json_encode($products);
        $stmt->close();
    } catch (Exception $e) {
        echo json_encode(['type' => 'error', 'message' => 'Search failed: ' . $e->getMessage()]);
    }
}

function readProducts() {
    global $connect;
    
    try {
        if (!$connect) {
            throw new Exception('Database connection failed');
        }
        
        $stmt = $connect->prepare("SELECT * FROM products ORDER BY product_id");
        
        if (!$stmt) {
            throw new Exception('Prepare statement failed: ' . $connect->error);
        }
        
        if (!$stmt->execute()) {
            throw new Exception('Execute failed: ' . $stmt->error);
        }
        
        $result = $stmt->get_result();
        $products = [];
        while ($row = $result->fetch_assoc()) {
            $products[] = $row;
        }
        
        echo json_encode($products);
        $stmt->close();
    } catch (Exception $e) {
        echo json_encode(['type' => 'error', 'message' => 'Read failed: ' . $e->getMessage()]);
    }
}

function checkDuplicateProduct($category, $brand, $name, $excludeId = null) {
    global $connect;
    
    try {
        // Check for exact match (category + brand + name)
        if ($excludeId) {
            $stmt = $connect->prepare("SELECT product_id FROM products WHERE category = ? AND brand = ? AND name = ? AND product_id != ?");
            $stmt->bind_param('sssi', $category, $brand, $name, $excludeId);
        } else {
            $stmt = $connect->prepare("SELECT product_id FROM products WHERE category = ? AND brand = ? AND name = ?");
            $stmt->bind_param('sss', $category, $brand, $name);
        }
        
        $stmt->execute();
        $result = $stmt->get_result();
        $exactMatch = $result->num_rows > 0;
        $stmt->close();
        
        if ($exactMatch) {
            return ['duplicate' => true, 'message' => 'A product with the same category, brand, and name already exists.'];
        }

        // Optional: Check for category + brand match (uncomment if needed)
        /*
        if ($excludeId) {
            $stmt = $connect->prepare("SELECT product_id FROM products WHERE category = ? AND brand = ? AND product_id != ?");
            $stmt->bind_param('ssi', $category, $brand, $excludeId);
        } else {
            $stmt = $connect->prepare("SELECT product_id FROM products WHERE category = ? AND brand = ?");
            $stmt->bind_param('ss', $category, $brand);
        }
        
        $stmt->execute();
        $result = $stmt->get_result();
        $categoryBrandMatch = $result->num_rows > 0;
        $stmt->close();
        
        if ($categoryBrandMatch) {
            return ['duplicate' => true, 'message' => 'A product with the same category and brand already exists.'];
        }
        */
        
        return ['duplicate' => false, 'message' => ''];
    } catch (Exception $e) {
        return ['duplicate' => false, 'message' => 'Error checking duplicates: ' . $e->getMessage()];
    }
}

function insertProduct() {
    global $connect;
    
    try {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            echo json_encode(['type' => 'error', 'message' => 'Invalid request method']);
            return;
        }

        if (!$connect) {
            throw new Exception('Database connection failed');
        }

        $required = ['category', 'brand', 'name', 'description', 'price', 'stock'];
        foreach ($required as $field) {
            if (empty($_POST[$field])) {
                echo json_encode(['type' => 'error', 'message' => "$field is required"]);
                return;
            }
        }

        $duplicateCheck = checkDuplicateProduct($_POST['category'], $_POST['brand'], $_POST['name']);
        if ($duplicateCheck['duplicate']) {
            echo json_encode(['type' => 'error', 'message' => $duplicateCheck['message']]);
            return;
        }

        $imagePath = '';
        if (isset($_FILES['product_image']) && $_FILES['product_image']['error'] === UPLOAD_ERR_OK) {
            $targetDir = '../uploads/';
            if (!is_dir($targetDir)) {
                mkdir($targetDir, 0755, true);
            }
            
            $fileExt = strtolower(pathinfo($_FILES['product_image']['name'], PATHINFO_EXTENSION));
            $allowedExt = ['jpg', 'jpeg', 'png', 'gif'];
            
            if (!in_array($fileExt, $allowedExt)) {
                echo json_encode(['type' => 'error', 'message' => 'Invalid file type']);
                return;
            }
            
            $fileName = uniqid() . '.' . $fileExt;
            $targetFile = $targetDir . $fileName;
            
            if (move_uploaded_file($_FILES['product_image']['tmp_name'], $targetFile)) {
                $imagePath = 'uploads/' . $fileName;
            }
        }

        $stmt = $connect->prepare("INSERT INTO products (category, brand, name, description, price, stock, product_image) VALUES (?, ?, ?, ?, ?, ?, ?)");
        
        if (!$stmt) {
            throw new Exception('Prepare statement failed: ' . $connect->error);
        }
        
        $stmt->bind_param("ssssdis", 
            $_POST['category'],
            $_POST['brand'],
            $_POST['name'],
            $_POST['description'],
            $_POST['price'],
            $_POST['stock'],
            $imagePath
        );

        if ($stmt->execute()) {
            echo json_encode(['type' => 'success', 'message' => 'Product added successfully']);
        } else {
            throw new Exception('Execute failed: ' . $stmt->error);
        }
        $stmt->close();
    } catch (Exception $e) {
        echo json_encode(['type' => 'error', 'message' => 'Insert failed: ' . $e->getMessage()]);
    }
}

function updateProduct() {
    global $connect;
    
    try {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            echo json_encode(['type' => 'error', 'message' => 'Invalid request method']);
            return;
        }

        if (!$connect) {
            throw new Exception('Database connection failed');
        }

        if (empty($_POST['product_id'])) {
            echo json_encode(['type' => 'error', 'message' => 'Product ID is required']);
            return;
        }

        $duplicateCheck = checkDuplicateProduct($_POST['category'], $_POST['brand'], $_POST['name'], $_POST['product_id']);
        if ($duplicateCheck['duplicate']) {
            echo json_encode(['type' => 'error', 'message' => $duplicateCheck['message']]);
            return;
        }

        $imagePath = $_POST['existing_image'] ?? '';
        
        if (isset($_FILES['product_image']) && $_FILES['product_image']['error'] === UPLOAD_ERR_OK) {
            $targetDir = '../uploads/';
            if (!is_dir($targetDir)) {
                mkdir($targetDir, 0755, true);
            }
            
            $fileExt = strtolower(pathinfo($_FILES['product_image']['name'], PATHINFO_EXTENSION));
            $allowedExt = ['jpg', 'jpeg', 'png', 'gif'];
            
            if (!in_array($fileExt, $allowedExt)) {
                echo json_encode(['type' => 'error', 'message' => 'Invalid file type']);
                return;
            }
            
            $fileName = uniqid() . '.' . $fileExt;
            $targetFile = $targetDir . $fileName;
            
            if (move_uploaded_file($_FILES['product_image']['tmp_name'], $targetFile)) {
                if (!empty($imagePath)) {
                    $oldImage = '../' . $imagePath;
                    if (file_exists($oldImage)) {
                        unlink($oldImage);
                    }
                }
                $imagePath = 'uploads/' . $fileName;
            }
        }

        $stmt = $connect->prepare("UPDATE products SET 
            category = ?, 
            brand = ?, 
            name = ?, 
            description = ?, 
            price = ?, 
            stock = ?, 
            product_image = ? 
            WHERE product_id = ?");
        
        if (!$stmt) {
            throw new Exception('Prepare statement failed: ' . $connect->error);
        }
        
        $stmt->bind_param("ssssdisi", 
            $_POST['category'],
            $_POST['brand'],
            $_POST['name'],
            $_POST['description'],
            $_POST['price'],
            $_POST['stock'],
            $imagePath,
            $_POST['product_id']
        );

        if ($stmt->execute()) {
            echo json_encode(['type' => 'success', 'message' => 'Product updated successfully']);
        } else {
            throw new Exception('Execute failed: ' . $stmt->error);
        }
        $stmt->close();
    } catch (Exception $e) {
        echo json_encode(['type' => 'error', 'message' => 'Update failed: ' . $e->getMessage()]);
    }
}

function deleteProduct() {
    global $connect;
    
    try {
        if (!$connect) {
            throw new Exception('Database connection failed');
        }
        
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['product_id'])) {
            echo json_encode(['type' => 'error', 'message' => 'Product ID is required']);
            return;
        }

        $stmt = $connect->prepare("SELECT product_image FROM products WHERE product_id = ?");
        if (!$stmt) {
            throw new Exception('Prepare statement failed: ' . $connect->error);
        }
        
        $stmt->bind_param('i', $data['product_id']);
        $stmt->execute();
        $result = $stmt->get_result();
        $product = $result->fetch_assoc();
        $stmt->close();

        $stmt = $connect->prepare("DELETE FROM products WHERE product_id = ?");
        if (!$stmt) {
            throw new Exception('Prepare statement failed: ' . $connect->error);
        }
        
        $stmt->bind_param('i', $data['product_id']);
        
        if ($stmt->execute()) {
            if (!empty($product['product_image'])) {
                $imagePath = '../' . $product['product_image'];
                if (file_exists($imagePath)) {
                    unlink($imagePath);
                }
            }
            echo json_encode(['type' => 'success', 'message' => 'Product deleted']);
        } else {
            throw new Exception('Execute failed: ' . $stmt->error);
        }
        $stmt->close();
    } catch (Exception $e) {
        echo json_encode(['type' => 'error', 'message' => 'Delete failed: ' . $e->getMessage()]);
    }
}
?>