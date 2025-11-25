<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");

require_once "../../config/database.php";

$database = new Database();
$conn = $database->getConnection();

// Decode request
$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['user_id'])) {
    echo json_encode(["status" => "error", "message" => "Missing user_id"]);
    exit;
}

$user_id = intval($data['user_id']);

$query = $conn->prepare("
    SELECT 
        id AS user_id,
        firstname,
        lastname,
        email,
        phone,
        dob,
        address,
        barangay,
        occupation,
        picture_url,
        user_type
    FROM users
    WHERE id = :id
    LIMIT 1
");

$query->bindParam(":id", $user_id);
$query->execute();

if ($query->rowCount() === 0) {
    echo json_encode(["status" => "error", "message" => "User not found"]);
    exit;
}

$user = $query->fetch(PDO::FETCH_ASSOC);

echo json_encode([
    "status" => "success",
    "data" => $user
]);
exit;
