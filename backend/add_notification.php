<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

// read JSON
$in = json_decode(file_get_contents("php://input"), true) ?? [];
$target = (int)($in["target_user_id"] ?? 0);
$msg    = trim($in["message"] ?? "");

if ($target <= 0 || $msg === "") {
    echo json_encode(["success" => false, "error" => "invalid"]);
    exit;
}

// DB CREDS — use SAME AS REST OF BACKEND
$servername = "localhost";
$username   = **REMOVED_USER**;    // <-- change to your real backend MySQL user
$password   = **REMOVED_PASS**;    // <-- same password as search_users.php
$dbname     = "**REMOVED_DB**";

$conn = new mysqli($servername, $username, $password, $dbname);

$stmt = $conn->prepare("
    INSERT INTO notifications (user_id, message, created_at, is_read)
    VALUES (?, ?, NOW(), 0)
");
$stmt->bind_param("is", $target, $msg);
$stmt->execute();

echo json_encode(["success" => true]);
