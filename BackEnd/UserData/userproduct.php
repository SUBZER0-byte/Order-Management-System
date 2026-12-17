<?php
include '../config/db.php';
include '../header.php';

header('Content-Type: application/json');

$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'read':
        readProducts();
        break;
    case 'getDiscounts':
        getDiscountRules();
        break;
    case 'getProductsWithDiscounts':
        getProductsWithDiscounts();
        break;
    default:
        echo json_encode([
            'type' => 'error',
            'message' => 'Invalid action'
        ]);
        break;
}

function readProducts() {
    global $connect;
    
    try {
        $query = "SELECT 
                    p.product_id,
                    p.category,
                    p.brand,
                    p.name,
                    p.description,
                    p.price,
                    p.stock,
                    p.product_image
                  FROM products p 
                  ORDER BY p.name ASC";
        
        $result = mysqli_query($connect, $query);
        
        if ($result) {
            $products = [];
            while ($row = mysqli_fetch_assoc($result)) {
                $row['product_image'] = formatImagePath($row['product_image']);
                $products[] = $row;
            }
            
            echo json_encode([
                'type' => 'success',
                'products' => $products
            ]);
        } else {
            throw new Exception(mysqli_error($connect));
        }
        
    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Failed to fetch products: ' . $e->getMessage()
        ]);
    }
}

function getDiscountRules() {
    global $connect;
    
    try {
        $query = "SELECT 
                    id,
                    name,
                    discount_type,
                    value,
                    min_order,
                    applies_to
                  FROM discount_rules 
                  ORDER BY min_order ASC, value DESC";
        
        $result = mysqli_query($connect, $query);
        
        if ($result) {
            $discounts = [];
            while ($row = mysqli_fetch_assoc($result)) {
                $discounts[] = $row;
            }
            
            echo json_encode([
                'type' => 'success',
                'discounts' => $discounts
            ]);
        } else {
            throw new Exception(mysqli_error($connect));
        }
        
    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Failed to fetch discount rules: ' . $e->getMessage()
        ]);
    }
}

function getProductsWithDiscounts() {
    global $connect;
    
    try {
        $productQuery = "SELECT 
                           p.product_id,
                           p.category,
                           p.brand,
                           p.name,
                           p.description,
                           p.price,
                           p.stock,
                           p.product_image
                         FROM products p 
                         ORDER BY p.name ASC";
        
        $productResult = mysqli_query($connect, $productQuery);
        
        if (!$productResult) {
            throw new Exception("Failed to fetch products: " . mysqli_error($connect));
        }
        
        $discountQuery = "SELECT 
                            id,
                            name,
                            discount_type,
                            value,
                            min_order,
                            applies_to
                          FROM discount_rules 
                          ORDER BY min_order ASC, value DESC";
        
        $discountResult = mysqli_query($connect, $discountQuery);
        
        if (!$discountResult) {
            throw new Exception("Failed to fetch discount rules: " . mysqli_error($connect));
        }
        
        $allDiscounts = [];
        while ($discount = mysqli_fetch_assoc($discountResult)) {
            $allDiscounts[] = $discount;
        }
        
        $productsWithDiscounts = [];
        while ($product = mysqli_fetch_assoc($productResult)) {
            $product['product_image'] = formatImagePath($product['product_image']);
            
            $applicableDiscounts = [];
            foreach ($allDiscounts as $discount) {
                if ($discount['applies_to'] === 'all' || 
                    strtolower($discount['applies_to']) === strtolower($product['category'])) {
                    $applicableDiscounts[] = $discount;
                }
            }
            
            $product['discounts'] = $applicableDiscounts;
            $productsWithDiscounts[] = $product;
        }
        
        echo json_encode([
            'type' => 'success',
            'products' => $productsWithDiscounts,
            'all_discounts' => $allDiscounts
        ]);
        
    } catch (Exception $e) {
        echo json_encode([
            'type' => 'error',
            'message' => 'Failed to fetch products with discounts: ' . $e->getMessage()
        ]);
    }
}

function calculateDiscountedPrice($originalPrice, $discount, $quantity = 1) {
    if ($quantity < $discount['min_order']) {
        return [
            'original_price' => $originalPrice,
            'discounted_price' => $originalPrice,
            'savings' => 0,
            'discount_applied' => false
        ];
    }
    
    $discountedPrice = $originalPrice;
    $savings = 0;
    
    if ($discount['discount_type'] === 'percentage') {
        $savings = ($originalPrice * $discount['value']) / 100;
        $discountedPrice = $originalPrice - $savings;
    } elseif ($discount['discount_type'] === 'fixed') {
        $savings = min($discount['value'], $originalPrice);
        $discountedPrice = max(0, $originalPrice - $discount['value']);
    }
    
    return [
        'original_price' => $originalPrice,
        'discounted_price' => $discountedPrice,
        'savings' => $savings,
        'discount_applied' => true,
        'discount_info' => $discount
    ];
}

function formatImagePath($imagePath) {
    if (empty($imagePath)) {
        return null;
    }
    
    if (strpos($imagePath, 'http') === 0) {
        return $imagePath;
    }
    
    $baseURL = 'http://localhost/OrderManagementSystem/BackEnd/';
    
    $imagePath = ltrim($imagePath, '/');
    
    return $baseURL . $imagePath;
}

function getBestDiscount($productPrice, $discounts, $quantity = 1) {
    if (empty($discounts)) {
        return [
            'original_price' => $productPrice,
            'discounted_price' => $productPrice,
            'savings' => 0,
            'best_discount' => null
        ];
    }
    
    $bestSavings = 0;
    $bestDiscount = null;
    $bestDiscountedPrice = $productPrice;
    
    foreach ($discounts as $discount) {
        $result = calculateDiscountedPrice($productPrice, $discount, $quantity);
        
        if ($result['discount_applied'] && $result['savings'] > $bestSavings) {
            $bestSavings = $result['savings'];
            $bestDiscount = $discount;
            $bestDiscountedPrice = $result['discounted_price'];
        }
    }
    
    return [
        'original_price' => $productPrice,
        'discounted_price' => $bestDiscountedPrice,
        'savings' => $bestSavings,
        'best_discount' => $bestDiscount
    ];
}
?>