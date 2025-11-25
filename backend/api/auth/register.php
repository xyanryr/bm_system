
<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);


header("Content-Type: application/json");
require_once("../../config/database.php");

$database = new Database();
$conn = $database->getConnection();

$data = json_decode(file_get_contents("php://input"), true);

if (
    empty($data['firstname']) ||
    empty($data['lastname']) ||
    empty($data['email']) ||
    empty($data['phone']) ||
    empty($data['address']) ||
    empty($data['barangay']) ||
    empty($data['password'])
) {
    echo json_encode(["status" => "error", "message" => "All fields are required"]);
    exit;
}


$firstname = trim($data['firstname']);
$lastname = trim($data['lastname']);
$email = trim($data['email']);
$password = $data['password'];

// Check if email already exists
$checkQuery = $conn->prepare("SELECT id FROM users WHERE email = :email LIMIT 1");
$checkQuery->bindParam(":email", $email);
$checkQuery->execute();

if ($checkQuery->rowCount() > 0) {
    echo json_encode(["status" => "error", "message" => "Email already registered"]);
    exit;
}

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

// Insert new user
$insert = $conn->prepare("
    INSERT INTO users (firstname, lastname, email, phone, address, barangay, password, user_type, status)
    VALUES (:firstname, :lastname, :email, :phone, :address, :barangay, :password, 'resident', 'active')
");

$insert->bindParam(":firstname", $firstname);
$insert->bindParam(":lastname", $lastname);
$insert->bindParam(":email", $email);
$insert->bindParam(":phone", $data['phone']);
$insert->bindParam(":address", $data['address']);
$insert->bindParam(":barangay", $data['barangay']);
$insert->bindParam(":password", $hashedPassword);

if ($insert->execute()) {
    echo json_encode(["status" => "success", "message" => "Account created successfully"]);
} else {
    $errorInfo = $insert->errorInfo();
    echo json_encode(["status" => "error", "message" => $errorInfo[2]]);
}
