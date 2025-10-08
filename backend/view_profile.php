<?php
//logging into the database
$host = "localhost";
$db   = "**REMOVED_DB**";
$user = **REMOVED_USER**;
$pass = **REMOVED_PASS**;

try {
    $dsn = "mysql:host=$host;dbname=$db;charset=utf8mb4";
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, // throw errors
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, // nice array format
    ]);
    // If we get here, connection succeeded
} catch (PDOException $e) {
    // If something fails (like wrong password/db doesn’t exist)
    die("DB connection failed: " . $e->getMessage());
}

//get the post id from url query params in get request
// ex http://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/backend/view_listing.php?id=1234
if (!isset($_GET['id'])) { //no id passed in
    http_response_code(400);
    echo json_encode(["error" => "Missing id parameter"]);
    exit;
}

$post_id = $_GET['id'];

//query the db safely using prepared statement
$stmt = $pdo->prepare("SELECT * FROM posts WHERE post_id = ?");
$stmt->execute([$post_id]);
$postRow = $stmt->fetch();

//handle case where post row not found in db
if (!$postRow) {
    http_response_code(404);
    echo json_encode(["error" => "Post not found"]);
    exit;
}

header('Content-Type: application/json');
echo json_encode($postRow);
?>