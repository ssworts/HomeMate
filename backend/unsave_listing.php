<?php
session_start();

// --- DB credentials ---
$host = "localhost";
$db   = "**REMOVED_DB**";
$user = **REMOVED_USER**;
$pass = **REMOVED_PASS**;

// Connect to DB
try {
    $dsn = "mysql:host=$host;dbname=$db;charset=utf8mb4";
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "DB connection failed"]);
    exit;
}

$_SESSION["user_id"] = 13; // REMOVE LATER

// Must be logged in
if (!isset($_SESSION['user_id'])) {
    echo json_encode(["success" => false, "error" => "Not logged in"]);
    exit;
}

$user_id = $_SESSION['user_id'];

// Parse JSON input: { "post_id": 123 }
$input = json_decode(file_get_contents("php://input"), true);

if (!isset($input["post_id"])) {
    echo json_encode(["success" => false, "error" => "post_id missing"]);
    exit;
}

$post_id = $input["post_id"];

// DELETE the row
$stmt = $pdo->prepare("
    DELETE FROM saved_posts 
    WHERE user_id = ? AND post_id = ?
");

$stmt->execute([$user_id, $post_id]);

echo json_encode([
    "success" => true,
    "message" => "Listing unsaved"
]);
?>