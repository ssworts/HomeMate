<?php
// Start the PHP session to access $_SESSION variables
session_start();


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



// Set headers for JSON output and CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Be specific about your domain in production
header('Access-Control-Allow-Methods: GET');

$user_id = $_SESSION['user_id'] ?? 0;
$user_name = 'Guest';
$avatar_path = null;                  // ⬅️ Initialize avatar path

if ($user_id > 0) {
    try {
        // ⬅️ Fetch the avatar_path along with the name
        $sql = "SELECT name, avatar_path FROM users WHERE id = :user_id";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([':user_id' => $user_id]);
        $user = $stmt->fetch();

        if ($user) {
            $user_name = $user['name'];
            $avatar_path = $user['avatar_path']; // Store the fetched path
        }
    } catch (PDOException $e) { /* error handling */ }
}

// ⬅️ Return the avatar path in the JSON response
echo json_encode([
    'user_id' => (int)$user_id,
    'user_name' => $user_name,
    'avatar_path' => $avatar_path
]);
?>