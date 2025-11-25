<?php
header("Content-Type: application/json");
require_once "../../config/database.php";

$db = new Database();
$conn = $db->getConnection();

// Optional: accept ?show=past|upcoming|all or POST filters
$show = $_GET['show'] ?? 'upcoming';

// Build query
if ($show === 'past') {
    $stmt = $conn->prepare("SELECT * FROM events WHERE event_date < CURDATE() ORDER BY event_date DESC, event_time DESC");
} else {
    // upcoming or default
    $stmt = $conn->prepare("SELECT * FROM events WHERE status='published' AND (event_date >= CURDATE() OR is_all_day=1) ORDER BY event_date ASC, event_time ASC");
}

$stmt->execute();
$events = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode([
    "status" => "success",
    "events" => $events
]);
exit;
