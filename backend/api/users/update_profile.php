<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");

require_once '../../config/database.php';

$database = new Database();
$conn = $database->getConnection();

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data["user_id"]) || !isset($data["auth_token"])) {
    echo json_encode(["status" => "error", "message" => "Unauthorized request"]);
    exit;
}

$user_id = $data["user_id"];

// Basic session validation
$check = $conn->prepare("SELECT id FROM users WHERE id = :id LIMIT 1");
$check->execute([":id" => $user_id]);

if ($check->rowCount() == 0) {
    echo json_encode(["status" => "error", "message" => "Invalid session"]);
    exit;
}

// Update query
$query = "UPDATE users SET 
            firstname = :firstname,
            lastname = :lastname,
            phone = :phone,
            dob = :dob,
            address = :address,
            barangay = :barangay,
            occupation = :occupation";

$params = [
    ":firstname" => $data["firstname"],
    ":lastname"  => $data["lastname"],
    ":phone"     => $data["phone"],
    ":dob"       => $data["dob"],      // must be YYYY-MM-DD
    ":address"   => $data["address"],
    ":barangay"  => $data["barangay"],
    ":occupation" => $data["occupation"],
    ":id"        => $user_id
];

// Handle picture
if (!empty($data["picture_base64"])) {

    $imageData = explode(",", $data["picture_base64"])[1];
    $decoded = base64_decode($imageData);

    $folder = "../../../uploads/profile_pics/";
    if (!file_exists($folder)) {
        mkdir($folder, 0777, true);
    }

    $filename = "profile_" . $user_id . "_" . time() . ".png";
    $filepath = $folder . $filename;

    file_put_contents($filepath, $decoded);

    $query .= ", picture_url = :picture";
    $params[":picture"] = "/BARANGAY_MANAGEMENT_SYSTEM/uploads/profile_pics/" . $filename;
}

$query .= " WHERE id = :id";

$stmt = $conn->prepare($query);

if (!$stmt->execute($params)) {
    $err = $stmt->errorInfo();
    echo json_encode([
        "status" => "error",
        "message" => "SQL ERROR: " . $err[2]
    ]);
    exit;
}

echo json_encode(["status" => "success", "message" => "Profile updated successfully"]);
exit;
