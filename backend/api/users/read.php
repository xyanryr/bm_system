<?php
header('Content-Type: application/json');
include '../../config/database.php';

$stmt = $conn->prepare("
    SELECT 
        id,
        firstname,
        lastname,
        email,
        phone,
        address,
        barangay,
        user_type,
        status,
        created_at
    FROM users
    ORDER BY id DESC
");

$stmt->execute();
$users = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode($users);
