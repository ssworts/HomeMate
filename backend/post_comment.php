<?php
//require_once 'db_config.php';

// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', '**REMOVED_USER**'); // Replace with your MySQL username
define('DB_PASS', '**REMOVED_PASS**'); // Replace with your MySQL password
define('DB_NAME', '**REMOVED_DB**');     // Replace with your database name

// Establish PDO connection
try {
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4", DB_USER, DB_PASS);
    // Set PDO error mode to exception
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    // Set default fetch mode to associative array
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    // Kill the script and show error if connection fails
    die("Database Connection Error: " . $e->getMessage());
}



// Set headers for JSON output, CORS, and allowed methods
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Be more restrictive in production
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type'); // Essential for POST

// Handle pre-flight OPTIONS request (common in React/JS fetch)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method Not Allowed']);
    exit();
}

// Get JSON data sent from the frontend
$data = json_decode(file_get_contents('php://input'), true);

// 1. Validate Input
$post_id = $data['post_id'] ?? null; // e.g., 99
$user_id = $data['user_id'] ?? null; // e.g., 11 (ID of the logged-in user)
$content = $data['content'] ?? null; // The comment text
$parent_id = $data['parent_id'] ?? 0; // 0 for a top-level comment

if (!$post_id || !$user_id || !$content) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields.']);
    exit();
}

// 2. Insert into Database
try {
    // Sanitize content before insertion (optional, PDO binding helps)
    $content = htmlspecialchars($content, ENT_QUOTES, 'UTF-8'); 
    
    $sql = "INSERT INTO comments (post_id, user_id, content, parent_id) 
            VALUES (:post_id, :user_id, :content, :parent_id)";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':post_id' => $post_id,
        ':user_id' => $user_id,
        ':content' => $content,
        ':parent_id' => $parent_id
    ]);

    $new_comment_id = $pdo->lastInsertId();
    
    // 3. Send Success Response
    http_response_code(201); // Created
    echo json_encode([
        'message' => 'Comment posted successfully',
        'id' => $new_comment_id
    ]);

} catch (PDOException $e) {
    http_response_code(500); // Server Error
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}

//TODO: Update this to send notifcations to users for replies and to post owner when
//comment is submitted

//ALSO make sure front end is getting the proper post_id's from the browser

//ALSO need to add tagging

//ALSO need to get username and password of current user before submitting a comment
//Then just make sure that data sends along with everything else

//and maybe try to figure out whatever she means by "live update"
//Probably not fully possible but what else is new?
?>