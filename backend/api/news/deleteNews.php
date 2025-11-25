<?php
header("Content-Type: application/json");
require_once "../../config/database.php";

$database = new Database();
$conn = $database->getConnection();

$id = $_POST["id"] ?? null;

if (!$id) {
    echo json_encode(["status" => "error", "message" => "Missing ID"]);
    exit;
}

$stmt = $conn->prepare("DELETE FROM news WHERE id=?");
$stmt->execute([$id]);

echo json_encode(["status" => "success"]);
