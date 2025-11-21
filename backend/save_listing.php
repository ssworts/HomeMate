<?php
session_start();
// --- Database credentials ---
$host = "localhost";
$db   = "**REMOVED_DB**";
$user = **REMOVED_USER**;
$pass = **REMOVED_PASS**;

//logging into db
try {
    $dsn = "mysql:host=$host;dbname=$db;charset=utf8mb4";
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "DB connection failed"]);
    exit;
}

$_SESSION["user_id"] = 13; // DELETE LATER

// Make sure user is logged in
if (!isset($_SESSION['user_id'])) {
    echo json_encode(["success" => false, "error" => "Not logged in"]);
    exit;
}

//save their user id
$user_id = $_SESSION['user_id'];

// read JSON body: { "post_id": 123 }
$input = json_decode(file_get_contents("php://input"), true);

if (!isset($input["post_id"])) {
    echo json_encode(["success" => false, "error" => "post_id missing"]);
    exit;
}

$post_id = $input["post_id"];

// prevent duplicate saves (try fetch from saved table)
$stmt = $pdo->prepare("SELECT 1 FROM saved_posts WHERE user_id = ? AND post_id = ?");
$stmt->execute([$user_id, $post_id]);

if ($stmt->fetch()) {
    echo json_encode(["success" => true, "message" => "Already saved"]);
    exit;
}

// Insert into saved_posts
$insert = $pdo->prepare("
    INSERT INTO saved_posts (user_id, post_id) 
    VALUES (?, ?)
");

$insert->execute([$user_id, $post_id]);

echo json_encode(["success" => true, "message" => "Listing saved"]);
?>