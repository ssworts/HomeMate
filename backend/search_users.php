<?php
/******************************************************
 * search_users.php — supports both name search (teammate)
 * and @username search (your feature)
 *
 * GET: ?q=<query>
 *
 * If q starts with '@' → username autocomplete
 * Else → name autocomplete (legacy behavior)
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
if ($q === '') {
    echo json_encode([]);
    exit;
}

// --- DB creds (same as teammate’s endpoints) ---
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

    /******************************************************
     * YOUR FEATURE — @username autocomplete
     ******************************************************/
    if ($q[0] === '@') {
        $usernamePart = substr($q, 1);

        if (strlen($usernamePart) < 1) {
            echo json_encode([]);
            exit;
        }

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
    }

    /******************************************************
     * TEAMMATE FEATURE — name autocomplete
     ******************************************************/
    // Minimum 1+ chars already validated above
    $stmt = $pdo->prepare("
        SELECT id, name
        FROM users
        WHERE name LIKE :q
        ORDER BY name ASC
        LIMIT 10
    ");
    $stmt->execute([':q' => "%$q%"]);
    $rows = $stmt->fetchAll();

    echo json_encode($rows ?: []);
    exit;

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(["error" => "search_failed"]);
    exit;
}
