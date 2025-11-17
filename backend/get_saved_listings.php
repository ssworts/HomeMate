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

//first get the list of ids from saved_posts table
// Make sure user is logged in
if (!isset($_SESSION['user_id'])) {
    echo json_encode(["success" => false, "error" => "Not logged in"]);
    exit;
}

//save their user id
$user_id = $_SESSION['user_id'];

//Get saved post IDs for this user
$stmt = $conn->prepare("SELECT post_id FROM saved_posts WHERE user_id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

$savedIds = [];
while ($row = $result->fetch_assoc()) {
    $savedIds[] = $row['post_id'];
}

if (empty($savedIds)) {
    echo json_encode(["success" => true, "data" => []]);
    exit;
}

//then get full post info -> fetch posts using IN (...)
$placeholders = implode(',', array_fill(0, count($savedIds), '?'));
$types = str_repeat("i", count($savedIds));

$sql = "SELECT * FROM posts WHERE post_id IN ($placeholders)";
$stmt2 = $conn->prepare($sql);
$stmt2->bind_param($types, ...$savedIds);
$stmt2->execute();
$posts = $stmt2->get_result();

$data = [];
while ($post = $posts->fetch_assoc()) {
    $data[] = $post;
}

echo json_encode(["success" => true, "data" => $data]);
?>