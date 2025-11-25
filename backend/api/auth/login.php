<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");

require_once '../../config/database.php';

$database = new Database();
$conn = $database->getConnection();

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    $data = $_POST;
}

if (!isset($data['email']) || !isset($data['password'])) {
    echo json_encode([
        "status" => "error",
        "message" => "Email and password are required"
    ]);
    exit;
}


$email = trim($data['email']);
$password = trim($data['password']);

try {
    $query = "SELECT 
                id AS user_id, 
                firstname, 
                lastname, 
                email, 
                password, 
                user_type, 
                status 
              FROM users 
              WHERE email = :email
              LIMIT 1";

    $stmt = $conn->prepare($query);
    $stmt->bindParam(':email', $email);
    $stmt->execute();
} catch (PDOException $e) {
    echo json_encode([
        "status" => "error",
        "message" => "Database query failed: " . $e->getMessage()
    ]);
    exit;
}

if ($stmt->rowCount() === 0) {
    echo json_encode([
        "status" => "error",
        "message" => "Account not found"
    ]);
    exit;
}

$user = $stmt->fetch(PDO::FETCH_ASSOC);

// Check status
if ($user['status'] !== 'active') {
    echo json_encode([
        "status" => "error",
        "message" => "Your account is not active"
    ]);
    exit;
}

// Validate password
if (!password_verify($password, $user['password'])) {
    echo json_encode([
        "status" => "error",
        "message" => "Incorrect password"
    ]);
    exit;
}

$auth_token = bin2hex(random_bytes(32));

$update = $conn->prepare("UPDATE users SET auth_token=? WHERE id=?");
$update->execute([$auth_token, $user['user_id']]);

error_log("LOGIN SUCCESS: user_id=" . $user['user_id'] . " token=" . $auth_token);

echo json_encode([
    "status" => "success",
    "message" => "Login successful",
    "user_id" => $user['user_id'],
    "fullname" => $user['firstname'] . " " . $user['lastname'],
    "email" => $user['email'],
    "user_type" => $user['user_type'],
    "auth_token" => $auth_token
]);
exit;
