<?php
header("Content-Type: application/json");
require_once "../../config/database.php";

$db = new Database();
$conn = $db->getConnection();

$stmt = $conn->prepare("SELECT * FROM news ORDER BY created_at DESC");
$stmt->execute();

echo json_encode([
    "status" => "success",
    "news" => $stmt->fetchAll(PDO::FETCH_ASSOC)
]);
