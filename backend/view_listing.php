<?php
// START SESSION to access $_SESSION['user_id']
session_start();

// --- Database credentials ---
$host = "localhost";
$db   = "**REMOVED_DB**";
$user = **REMOVED_USER**;
$pass = **REMOVED_PASS**;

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

// --- Validate GET param ---
if (!isset($_GET['id'])) {
    http_response_code(400);
    echo json_encode(["error" => "Missing id parameter"]);
    exit;
}

$post_id = (int) $_GET['id'];

// Get the current user ID from the session, if set
$current_user_id = $_SESSION['user_id'] ?? null;

// --- Fetch post with creator info ---
$stmt = $pdo->prepare("
    SELECT 
        p.*, 
        u.name AS creator_name, 
        u.username AS creator_username,
        u.avatar_path AS creator_avatar
    FROM posts p
    JOIN users u ON u.id = p.creator
    WHERE p.post_id = ?
    LIMIT 1
");
$stmt->execute([$post_id]);
$postRow = $stmt->fetch();

if (!$postRow) {
    http_response_code(404);
    echo json_encode(["error" => "Post not found"]);
    exit;
}
$is_closed = $postRow['closed'] == 1;
$is_creator = $current_user_id && ($current_user_id == $postRow['creator']);

if ($is_closed && !$is_creator) {
    http_response_code(404);
    echo json_encode(["error" => "Listing is closed and you are not the creator."]);
    exit;
}
// ==========================================================

// Add viewer's id to response
$postRow['viewer_session_id'] = $current_user_id;

// --- Decode list-type columns ---
if (!empty($postRow['image_paths'])) {
    $postRow['image_paths'] = explode(',', $postRow['image_paths']);
}
if (!empty($postRow['utils'])) {
    $postRow['utils'] = explode(',', $postRow['utils']);
}
if (!empty($postRow['tags'])) {
    $postRow['tags'] = explode(',', $postRow['tags']);
}
if (!empty($postRow['roommates'])) {
    $postRow['roommates'] = explode(',', $postRow['roommates']);
}

header('Content-Type: application/json');
echo json_encode($postRow);
?>
