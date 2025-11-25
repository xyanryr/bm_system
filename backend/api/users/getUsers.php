<?php
header("Content-Type: application/json");
require_once("../../config/database.php");

$query = "SELECT id, fullname, email, barangay, user_type, status FROM users";
$result = $conn->query($query);

$users = [];

while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

echo json_encode($users);
