<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Content-Type: application/json");

require_once "../../config/database.php";

$database = new Database();
$conn = $database->getConnection();

// AUTH
$user_id = $_POST["user_id"] ?? null;
$auth_token = $_POST["auth_token"] ?? null;

if (!$user_id || !$auth_token) {
    echo json_encode(["status" => "error", "message" => "Unauthorized"]);
    exit;
}

$auth = $conn->prepare("
    SELECT user_type 
    FROM users 
    WHERE id = ? 
    AND TRIM(auth_token) = TRIM(?) 
    LIMIT 1
");
$auth->execute([$user_id, $auth_token]);

$u = $auth->fetch(PDO::FETCH_ASSOC);

if (!$u || $u["user_type"] !== "admin") {
    echo json_encode(["status" => "error", "message" => "Access denied"]);
    exit;
}

// REQUIRED ID
$id = $_POST["id"] ?? null;
if (!$id) {
    echo json_encode(["status" => "error", "message" => "Missing ID"]);
    exit;
}

// FIELDS
$title = $_POST["title"];
$description = $_POST["description"];
$link = $_POST["link"];

$image_path = null;

if (!empty($_FILES["image"]) && $_FILES["image"]["error"] === UPLOAD_ERR_OK) {

    $ext = strtolower(pathinfo($_FILES["image"]["name"], PATHINFO_EXTENSION));
    $filename = "news_" . time() . "." . $ext;

    $uploadDir = __DIR__ . "/../../../uploads/news/";
    if (!file_exists($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    move_uploaded_file($_FILES["image"]["tmp_name"], $uploadDir . $filename);
    $image_path = "/BARANGAY_MANAGEMENT_SYSTEM/uploads/news/" . $filename;
}

// UPDATE QUERY
$query = "UPDATE news SET title=?, description=?, link=?";
$params = [$title, $description, $link];

if ($image_path) {
    $query .= ", image_path=?";
    $params[] = $image_path;
}

$query .= " WHERE id=?";
$params[] = $id;

$stmt = $conn->prepare($query);
$stmt->execute($params);

echo json_encode(["status" => "success", "message" => "News updated"]);
