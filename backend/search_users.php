<?php
/******************************************************
 * search_users.php — search usernames for autocomplete
 * GET: ?q=<username>
 * Returns: [{ id, username }, ...]  (max 10)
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

// Must start with @
if ($q === '' || $q[0] !== '@') {
    echo json_encode([]);
    exit;
}

// Remove the @
$usernamePart = substr($q, 1);

// Require at least 1 char after @
if (strlen($usernamePart) < 1) {
    echo json_encode([]);
    exit;
}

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

    // Return username instead of name
    $stmt = $pdo->prepare("
        SELECT id, username
        FROM users
        WHERE username LIKE :q
        ORDER BY username ASC
        LIMIT 10
    ");
    $stmt->execute([':q' => "$usernamePart%"]);
    $rows = $stmt->fetchAll();

    echo json_encode($rows ?: []);
    exit;

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["error" => "search_failed"]);
    exit;
}
