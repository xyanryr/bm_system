<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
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

$event_date = $_POST['event_date'] ?? null;
$event_time = $_POST['event_time'] ?? null;
$is_all_day = isset($_POST['is_all_day']) ? (int)$_POST['is_all_day'] : 0;
$title = $_POST['title'] ?? '';
$description = $_POST['description'] ?? '';
$location = $_POST['location'] ?? '';
$status = $_POST['status'] ?? 'published';

if (trim($event_date) == '' || trim($title) == '') {
    echo json_encode(["status" => "error", "message" => "Date and title are required"]);
    exit;
}

$stmt = $conn->prepare("UPDATE events SET event_date=?, event_time=?, is_all_day=?, title=?, description=?, location=?, status=? WHERE id=?");
$stmt->execute([$event_date, $event_time ?: null, $is_all_day, $title, $description, $location, $status, $id]);

echo json_encode(["status" => "success", "message" => "Event updated"]);
exit;
