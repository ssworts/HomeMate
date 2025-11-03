<?php
/******************************************************
 * search_users.php — lightweight user search for autocomplete
 * GET: ?q=<query>
 * Returns: [{ id, name }, ...]  (max 10)
 ******************************************************/

ini_set('display_errors', 1);
error_reporting(E_ALL);
header('Content-Type: application/json');

// --- Require GET with q ---
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit;
}

$q = isset($_GET['q']) ? trim($_GET['q']) : '';
// Frontend can be set to fetch at 1 or 2 chars; allow 1+ safely here
if ($q === '' || strlen($q) < 1) {
    echo json_encode([]);
    exit;
}

// --- Same DB style as display_profile.php ---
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

    // Your users table has `id` and `name` (per display_profile.php)
    // Use LIKE with wildcard, limit to 10 for snappy UX
    $stmt = $pdo->prepare("
        SELECT id, name
        FROM users
        WHERE name LIKE :q
        ORDER BY name ASC
        LIMIT 10
    ");
    $stmt->execute([':q' => "%$q%"]);
    $rows = $stmt->fetchAll();

    // Frontend expects a bare array of objects
    echo json_encode($rows ?: []);
    exit;

} catch (Throwable $e) {
    // On dev, you’ll see the warning above because display_errors=1
    http_response_code(500);
    echo json_encode(["error" => "search_failed"]);
    exit;
}
