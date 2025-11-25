<?php
header("Content-Type: application/json");
require_once "../../config/database.php";

$db = new Database();
$conn = $db->getConnection();

$user_id = $_POST['user_id'] ?? null;
$auth_token = $_POST['auth_token'] ?? null;

if (!$user_id || !$auth_token) {
    echo json_encode(["status" => "error", "message" => "Unauthorized"]);
    exit;
}

$auth = $conn->prepare("SELECT user_type FROM users WHERE id=? AND TRIM(auth_token)=TRIM(?) LIMIT 1");
$auth->execute([$user_id, $auth_token]);
$u = $auth->fetch(PDO::FETCH_ASSOC);
if (!$u || ($u['user_type'] !== 'admin' && $u['user_type'] !== 'staff')) {
    echo json_encode(["status" => "error", "message" => "Access denied"]);
    exit;
}

$id = $_POST['id'] ?? null;
if (!$id) {
    echo json_encode(["status" => "error", "message" => "Missing ID"]);
    exit;
}

// Option 1: hard delete
$stmt = $conn->prepare("DELETE FROM events WHERE id=?");
$stmt->execute([$id]);

// Option 2 (soft): $stmt = $conn->prepare("UPDATE events SET status='cancelled' WHERE id=?"); $stmt->execute([$id]);

echo json_encode(["status" => "success"]);
exit;
