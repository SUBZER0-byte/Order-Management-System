<?php
include '../config/db.php'; 
include '../header.php';

header('Content-Type: application/json');

$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'read':
        readPricingData();
        break;
    case 'insert':
        insertPricingOrDiscount();
        break;
    case 'update':
        updatePricingOrDiscount();
        break;
    case 'delete':
        deletePricingOrDiscount();
        break;
    default:
        echo json_encode(['type' => 'error', 'message' => 'Invalid action']);
        break;
}

function readPricingData() {
    global $connect;

    $pricing = $connect->query("SELECT * FROM pricing_rules");
    
    $discounts = $connect->query("SELECT * FROM discount_rules");
    
    $categories_query = $connect->query("SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND category != '' ORDER BY category");
    $categories = [];
    if ($categories_query) {
        while ($row = $categories_query->fetch_assoc()) {
            $categories[] = $row['category'];
        }
    }

    echo json_encode([
        "pricing" => $pricing ? $pricing->fetch_all(MYSQLI_ASSOC) : [],
        "discounts" => $discounts ? $discounts->fetch_all(MYSQLI_ASSOC) : [],
        "categories" => $categories
    ]);
}

function updateProductPrices($applies_to, $new_price) {
    global $connect;
    
    if ($applies_to === 'all') {
        $stmt = $connect->prepare("UPDATE products SET price = ?");
        $stmt->bind_param("d", $new_price);
    } else {
        $stmt = $connect->prepare("UPDATE products SET price = ? WHERE category = ?");
        $stmt->bind_param("ds", $new_price, $applies_to);
    }
    
    $result = $stmt->execute();
    $stmt->close();
    
    return $result;
}

function insertPricingOrDiscount() {
    global $connect;

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(['type' => 'error', 'message' => 'Invalid request method']);
        return;
    }

    $type = $_POST['type'] ?? '';

    if ($type === 'pricing') {
        if (empty($_POST['name']) || !isset($_POST['price']) || empty($_POST['applies_to'])) {
            echo json_encode(['type' => 'error', 'message' => 'Missing pricing fields']);
            return;
        }

        if ($_POST['applies_to'] !== 'all') {
            $category_check = $connect->prepare("SELECT COUNT(*) as count FROM products WHERE category = ?");
            $category_check->bind_param("s", $_POST['applies_to']);
            $category_check->execute();
            $result = $category_check->get_result()->fetch_assoc();
            
            if ($result['count'] == 0) {
                echo json_encode(['type' => 'error', 'message' => 'Selected category does not exist in products']);
                return;
            }
            $category_check->close();
        }

        $existing_check = $connect->prepare("SELECT id FROM pricing_rules WHERE applies_to = ?");
        $existing_check->bind_param("s", $_POST['applies_to']);
        $existing_check->execute();
        $existing_result = $existing_check->get_result();
        
        if ($existing_result->num_rows > 0) {
            echo json_encode(['type' => 'error', 'message' => 'A pricing rule already exists for this category. Please update the existing rule instead.']);
            $existing_check->close();
            return;
        }
        $existing_check->close();

        $connect->begin_transaction();

        try {
            $stmt = $connect->prepare("INSERT INTO pricing_rules (name, price, applies_to) VALUES (?, ?, ?)");
            $stmt->bind_param("sds", $_POST['name'], $_POST['price'], $_POST['applies_to']);
            
            if (!$stmt->execute()) {
                throw new Exception('Failed to insert pricing rule: ' . $stmt->error);
            }
            $stmt->close();

            if (!updateProductPrices($_POST['applies_to'], $_POST['price'])) {
                throw new Exception('Failed to update product prices');
            }

            $connect->commit();
            echo json_encode(['type' => 'success', 'message' => 'Pricing rule created and product prices updated successfully']);

        } catch (Exception $e) {
            $connect->rollback();
            echo json_encode(['type' => 'error', 'message' => $e->getMessage()]);
        }

    } elseif ($type === 'discount') {
        if (empty($_POST['name']) || empty($_POST['discount_type']) || !isset($_POST['value']) || !isset($_POST['min_order']) || empty($_POST['applies_to'])) {
            echo json_encode(['type' => 'error', 'message' => 'Missing discount fields']);
            return;
        }

        if ($_POST['applies_to'] !== 'all') {
            $category_check = $connect->prepare("SELECT COUNT(*) as count FROM products WHERE category = ?");
            $category_check->bind_param("s", $_POST['applies_to']);
            $category_check->execute();
            $result = $category_check->get_result()->fetch_assoc();
            
            if ($result['count'] == 0) {
                echo json_encode(['type' => 'error', 'message' => 'Selected category does not exist in products']);
                return;
            }
            $category_check->close();
        }

        $stmt = $connect->prepare("INSERT INTO discount_rules (name, discount_type, value, min_order, applies_to) VALUES (?, ?, ?, ?, ?)");
        $stmt->bind_param("ssdds", $_POST['name'], $_POST['discount_type'], $_POST['value'], $_POST['min_order'], $_POST['applies_to']);

        if ($stmt->execute()) {
            echo json_encode(['type' => 'success', 'message' => 'Discount rule inserted successfully']);
        } else {
            echo json_encode(['type' => 'error', 'message' => 'Insert failed: ' . $stmt->error]);
        }
        $stmt->close();

    } else {
        echo json_encode(['type' => 'error', 'message' => 'Invalid type']);
        return;
    }
}

function updatePricingOrDiscount() {
    global $connect;

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(['type' => 'error', 'message' => 'Invalid request method']);
        return;
    }

    $type = $_POST['type'] ?? '';
    $id = $_POST['id'] ?? null;

    if (!$id) {
        echo json_encode(['type' => 'error', 'message' => 'ID is required for update']);
        return;
    }

    if ($type === 'pricing') {
        if (empty($_POST['name']) || !isset($_POST['price']) || empty($_POST['applies_to'])) {
            echo json_encode(['type' => 'error', 'message' => 'Missing pricing fields']);
            return;
        }

        if ($_POST['applies_to'] !== 'all') {
            $category_check = $connect->prepare("SELECT COUNT(*) as count FROM products WHERE category = ?");
            $category_check->bind_param("s", $_POST['applies_to']);
            $category_check->execute();
            $result = $category_check->get_result()->fetch_assoc();
            
            if ($result['count'] == 0) {
                echo json_encode(['type' => 'error', 'message' => 'Selected category does not exist in products']);
                return;
            }
            $category_check->close();
        }

        $old_rule_stmt = $connect->prepare("SELECT applies_to FROM pricing_rules WHERE id = ?");
        $old_rule_stmt->bind_param("i", $id);
        $old_rule_stmt->execute();
        $old_rule = $old_rule_stmt->get_result()->fetch_assoc();
        $old_rule_stmt->close();

        if (!$old_rule) {
            echo json_encode(['type' => 'error', 'message' => 'Pricing rule not found']);
            return;
        }

        if ($old_rule['applies_to'] !== $_POST['applies_to']) {
            $existing_check = $connect->prepare("SELECT id FROM pricing_rules WHERE applies_to = ? AND id != ?");
            $existing_check->bind_param("si", $_POST['applies_to'], $id);
            $existing_check->execute();
            $existing_result = $existing_check->get_result();
            
            if ($existing_result->num_rows > 0) {
                echo json_encode(['type' => 'error', 'message' => 'A pricing rule already exists for this category. Please choose a different category.']);
                $existing_check->close();
                return;
            }
            $existing_check->close();
        }

        $connect->begin_transaction();

        try {
            $stmt = $connect->prepare("UPDATE pricing_rules SET name = ?, price = ?, applies_to = ? WHERE id = ?");
            $stmt->bind_param("sdsi", $_POST['name'], $_POST['price'], $_POST['applies_to'], $id);
            
            if (!$stmt->execute()) {
                throw new Exception('Failed to update pricing rule: ' . $stmt->error);
            }
            $stmt->close();

            if (!updateProductPrices($_POST['applies_to'], $_POST['price'])) {
                throw new Exception('Failed to update product prices');
            }

            $connect->commit();
            echo json_encode(['type' => 'success', 'message' => 'Pricing rule updated and product prices updated successfully']);

        } catch (Exception $e) {
            $connect->rollback();
            echo json_encode(['type' => 'error', 'message' => $e->getMessage()]);
        }

    } elseif ($type === 'discount') {
        if (empty($_POST['name']) || empty($_POST['discount_type']) || !isset($_POST['value']) || !isset($_POST['min_order']) || empty($_POST['applies_to'])) {
            echo json_encode(['type' => 'error', 'message' => 'Missing discount fields']);
            return;
        }

        if ($_POST['applies_to'] !== 'all') {
            $category_check = $connect->prepare("SELECT COUNT(*) as count FROM products WHERE category = ?");
            $category_check->bind_param("s", $_POST['applies_to']);
            $category_check->execute();
            $result = $category_check->get_result()->fetch_assoc();
            
            if ($result['count'] == 0) {
                echo json_encode(['type' => 'error', 'message' => 'Selected category does not exist in products']);
                return;
            }
            $category_check->close();
        }

        $stmt = $connect->prepare("UPDATE discount_rules SET name = ?, discount_type = ?, value = ?, min_order = ?, applies_to = ? WHERE id = ?");
        $stmt->bind_param("ssdsdi", $_POST['name'], $_POST['discount_type'], $_POST['value'], $_POST['min_order'], $_POST['applies_to'], $id);

        if ($stmt->execute()) {
            echo json_encode(['type' => 'success', 'message' => 'Discount rule updated successfully']);
        } else {
            echo json_encode(['type' => 'error', 'message' => 'Update failed: ' . $stmt->error]);
        }
        $stmt->close();

    } else {
        echo json_encode(['type' => 'error', 'message' => 'Invalid type']);
        return;
    }
}

function deletePricingOrDiscount() {
    global $connect;

    $data = json_decode(file_get_contents("php://input"), true);

    if (empty($data['id']) || empty($data['table'])) {
        echo json_encode(['type' => 'error', 'message' => 'Missing parameters']);
        return;
    }

    $id = $data['id'];
    $table = $data['table'] === "pricing" ? "pricing_rules" : "discount_rules";

    if (!in_array($table, ['pricing_rules', 'discount_rules'])) {
        echo json_encode(['type' => 'error', 'message' => 'Invalid table name']);
        return;
    }

    if ($table === 'pricing_rules') {
        $rule_stmt = $connect->prepare("SELECT applies_to FROM pricing_rules WHERE id = ?");
        $rule_stmt->bind_param("i", $id);
        $rule_stmt->execute();
        $rule = $rule_stmt->get_result()->fetch_assoc();
        $rule_stmt->close();

        if (!$rule) {
            echo json_encode(['type' => 'error', 'message' => 'Pricing rule not found']);
            return;
        }

        $connect->begin_transaction();

        try {
            $stmt = $connect->prepare("DELETE FROM pricing_rules WHERE id = ?");
            $stmt->bind_param("i", $id);
            
            if (!$stmt->execute()) {
                throw new Exception('Failed to delete pricing rule: ' . $stmt->error);
            }
            $stmt->close();

            $connect->commit();
            echo json_encode(['type' => 'success', 'message' => 'Pricing rule deleted successfully. Product prices remain unchanged.']);

        } catch (Exception $e) {
            $connect->rollback();
            echo json_encode(['type' => 'error', 'message' => $e->getMessage()]);
        }
    } else {
        $stmt = $connect->prepare("DELETE FROM discount_rules WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['type' => 'success', 'message' => 'Discount rule deleted successfully']);
        } else {
            echo json_encode(['type' => 'error', 'message' => 'Delete failed: ' . $stmt->error]);
        }
        $stmt->close();
    }
}
?>