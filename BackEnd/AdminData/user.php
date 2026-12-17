<?php

include '../config/db.php'; 
include '../header.php';

header('Content-Type: application/json');

$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'login':
        loginUser();
        break;
    case 'signup':
        signUpUser();
        break;
    case 'search':
        searchUsers();
        break;
    case 'read':
        readUsers();
        break;
    case 'insert':
        insertUser();
        break;
    case 'update':
        updateUser();
        break;
    case 'delete':
        deleteUser();
        break;
    default:
        echo json_encode([
            'type' => 'error',
            'message' => 'Invalid action'
        ]);
        break;
}

function loginUser()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['username']) || !isset($data['password'])) {
        echo json_encode(['type' => 'error', 'message' => 'Username and password required']);
        return;
    }

    $username = $data['username'];
    $password = $data['password'];

    $stmt = $connect->prepare("SELECT * FROM users WHERE username = ?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($user = $result->fetch_assoc()) {
        if ($user['password'] === $password) {
            echo json_encode([
                'type' => 'success',
                'message' => 'Login successful',
                'user' => [
                    'username' => $user['username'],
                    'email' => $user['email']
                ]
            ]);
        } else {
            echo json_encode(['type' => 'error', 'message' => 'Incorrect password']);
        }
    } else {
        echo json_encode(['type' => 'error', 'message' => 'User not found']);
    }

    $stmt->close();
}

function signUpUser() {
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['username'], $data['password'], $data['email'])) {
        echo json_encode(['type' => 'error', 'message' => 'Username, password, and email are required']);
        return;
    }

    $username = $data['username'];
    $password = $data['password'];
    $email = $data['email'];

    $checkStmt = $connect->prepare("SELECT user_id FROM users WHERE username = ? OR email = ?");
    $checkStmt->bind_param("ss", $username, $email);
    $checkStmt->execute();
    $checkResult = $checkStmt->get_result();

    if ($checkResult->num_rows > 0) {
        echo json_encode(['type' => 'error', 'message' => 'Username or email already exists']);
        $checkStmt->close();
        return;
    }
    $checkStmt->close();

    $stmt = $connect->prepare("INSERT INTO users (username, password, email) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $username, $password, $email);

    if ($stmt->execute()) {
        echo json_encode(['type' => 'success', 'message' => 'User registered successfully']);
    } else {
        echo json_encode(['type' => 'error', 'message' => 'Failed to register user']);
    }

    $stmt->close();
}

function searchUsers()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);

    if (isset($data['query'])) {
        $query = "%" . $data['query'] . "%";

        $stmt = $connect->prepare("SELECT * FROM users WHERE username LIKE ? ORDER BY username ASC");
        $stmt->bind_param("s", $query);
        $stmt->execute();
        $result = $stmt->get_result();
        $stmt->close();

        $users = [];
        while ($row = $result->fetch_assoc()) {
            $users[] = $row;
        }

        echo json_encode($users);
    } else {
        echo json_encode(['type' => 'error', 'message' => 'Search query missing']);
    }
}

function readUsers() 
{
    global $connect;

    $stmt = $connect->prepare("SELECT * FROM users ORDER BY username ASC");
    $stmt->execute();
    $result = $stmt->get_result();
    $stmt->close();

    $data = [];
    while ($user = $result->fetch_assoc()) {
        $data[] = $user;
    }

    echo json_encode($data);
}

function insertUser()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);

    if (isset($data['username'], $data['email'], $data['password'])) {
        $username = $data['username'];
        $email = $data['email'];
        $password = $data['password'];

        $checkStmt = $connect->prepare("SELECT * FROM users WHERE username = ?");
        $checkStmt->bind_param("s", $username);
        $checkStmt->execute();
        $checkResult = $checkStmt->get_result();

        if ($checkResult->num_rows > 0) {
            echo json_encode(['type' => 'error', 'message' => 'Username already exists']);
            $checkStmt->close();
            return;
        }
        $checkStmt->close();

        $stmt = $connect->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
        $stmt->bind_param("sss", $username, $email, $password);

        if ($stmt->execute()) {
            echo json_encode(['type' => 'success', 'message' => 'User inserted successfully']);
        } else {
            echo json_encode(['type' => 'error', 'message' => 'Failed to insert user']);
        }

        $stmt->close();
    } else {
        echo json_encode(['type' => 'error', 'message' => 'Invalid input']);
    }
}

function updateUser()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);

    if (isset($data['user_id'], $data['username'], $data['email'])) {
        $user_id = $data['user_id'];
        $username = $data['username'];
        $email = $data['email'];
        $password = isset($data['password']) ? $data['password'] : '';

        $checkStmt = $connect->prepare("SELECT * FROM users WHERE username = ? AND user_id != ?");
        $checkStmt->bind_param("si", $username, $user_id);
        $checkStmt->execute();
        $checkResult = $checkStmt->get_result();

        if ($checkResult->num_rows > 0) {
            echo json_encode(['type' => 'error', 'message' => 'Username already exists']);
            $checkStmt->close();
            return;
        }
        $checkStmt->close();

        if (!empty($password)) {
            $stmt = $connect->prepare("UPDATE users SET username = ?, email = ?, password = ? WHERE user_id = ?");
            $stmt->bind_param("sssi", $username, $email, $password, $user_id);
        } else {
            $stmt = $connect->prepare("UPDATE users SET username = ?, email = ? WHERE user_id = ?");
            $stmt->bind_param("ssi", $username, $email, $user_id);
        }

        if ($stmt->execute()) {
            echo json_encode(['type' => 'success', 'message' => 'User updated successfully']);
        } else {
            echo json_encode(['type' => 'error', 'message' => 'Failed to update user']);
        }

        $stmt->close();
    } else {
        echo json_encode(['type' => 'error', 'message' => 'Invalid input']);
    }
}

function deleteUser()
{
    global $connect;
    $data = json_decode(file_get_contents('php://input'), true);

    if (isset($data['user_id'])) {
        $user_id = $data['user_id'];

        $stmt = $connect->prepare("DELETE FROM users WHERE user_id = ?");
        $stmt->bind_param('i', $user_id);
        $stmt->execute();
        $stmt->close();

        echo json_encode([
            'type' => 'success',
            'message' => 'User deleted'
        ]);
    } else {
        echo json_encode([
            'type' => 'error',
            'message' => 'User ID is required'
        ]);
    }
}
