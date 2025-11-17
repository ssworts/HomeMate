<?php
/**
 * get_homepage.php — unified version
 * Supports:
 * - scope=public | mine
 * - Optional filters: minPrice, maxPrice, bedrooms, bathrooms, minSqft, maxSqft
 * - Optional q=... text search (title, addr)
 * - Session user filtering for "mine"
 * - Returns the 'closed' status for each listing
 */

// Enable error logging to a file instead of output
ini_set('display_errors', 0);
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/debug_homepage.log');

// Log that the script started
file_put_contents(__DIR__ . '/debug_homepage.log', "[" . date('Y-m-d H:i:s') . "] Script started\n", FILE_APPEND);

/* ===== CORS ===== */
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/* ===== Session ===== */
session_start();
file_put_contents(__DIR__ . '/debug_homepage.log', "[" . date('Y-m-d H:i:s') . "] Session started\n", FILE_APPEND);

/* ===== DB connection ===== */
$DB_HOST = "localhost";
$DB_USER = **REMOVED_USER**;
$DB_PASS = **REMOVED_PASS**;
$DB_NAME = "**REMOVED_DB**";

try {
    $conn = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);
    
    if ($conn->connect_error) {
        file_put_contents(__DIR__ . '/debug_homepage.log', "[" . date('Y-m-d H:i:s') . "] DB Connection FAILED: " . $conn->connect_error . "\n", FILE_APPEND);
        throw new Exception('Database connection failed: ' . $conn->connect_error);
    }
    
    $conn->set_charset("utf8mb4");
    file_put_contents(__DIR__ . '/debug_homepage.log', "[" . date('Y-m-d H:i:s') . "] DB Connected successfully\n", FILE_APPEND);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'db_connection_failed', 'message' => $e->getMessage()]);
    exit;
}

/* ===== Inputs ===== */
$scope      = strtolower($_GET['scope'] ?? 'public');
$q          = trim($_GET['q'] ?? '');
$minPrice   = $_GET['minPrice']  ?? '';
$maxPrice   = $_GET['maxPrice']  ?? '';
$bedrooms   = $_GET['bedrooms']  ?? '';
$bathrooms  = $_GET['bathrooms'] ?? '';
$minSqft    = $_GET['minSqft']   ?? '';
$maxSqft    = $_GET['maxSqft']   ?? '';
$debug      = isset($_GET['debug']) ? (int)$_GET['debug'] : 0;

file_put_contents(__DIR__ . '/debug_homepage.log', "[" . date('Y-m-d H:i:s') . "] Scope: $scope\n", FILE_APPEND);

/* ===== Detect session user ===== */
$SESSION_KEYS = ['user_id','id','session_id','uid','userid'];
$user_id = null;
foreach ($SESSION_KEYS as $key) {
    if (!empty($_SESSION[$key])) {
        $user_id = (int)$_SESSION[$key];
        break;
    }
}

file_put_contents(__DIR__ . '/debug_homepage.log', "[" . date('Y-m-d H:i:s') . "] User ID: " . ($user_id ?? 'null') . "\n", FILE_APPEND);

if ($debug && isset($_GET['force_user_id'])) {
    $user_id = (int)$_GET['force_user_id'];
}

/* ===== Build dynamic WHERE ===== */
$where = [];

if ($scope === 'mine') {
    if (!$user_id) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'error' => 'not_authenticated']);
        exit;
    }
    // Show all posts by the creator, including closed ones
    $where[] = "creator = " . intval($user_id);
} else {
    // If not 'mine' (public scope), only show listings that are NOT closed
    $where[] = "closed = 0";
}

if ($minPrice !== '')  $where[] = "rent >= " . floatval($minPrice);
if ($maxPrice !== '')  $where[] = "rent <= " . floatval($maxPrice);
if ($bedrooms !== '')  $where[] = "bed = " . intval($bedrooms);
if ($bathrooms !== '') $where[] = "bath = " . intval($bathrooms);
if ($minSqft !== '')   $where[] = "sqFT >= " . floatval($minSqft);
if ($maxSqft !== '')   $where[] = "sqFT <= " . floatval($maxSqft);

if ($q !== '') {
    $like = "%" . $conn->real_escape_string($q) . "%";
    $where[] = "(title LIKE '$like' OR addr LIKE '$like')";
}

$where_sql = count($where) ? 'WHERE ' . implode(' AND ', $where) : '';

/* ===== Query ===== */
$sql = "
    SELECT 
        post_id, title, rent, bed, bath, addr, image_paths, utils, tags, roommates, creator, sqFT, description, closed
    FROM posts
    $where_sql
    ORDER BY post_id DESC
";

file_put_contents(__DIR__ . '/debug_homepage.log', "[" . date('Y-m-d H:i:s') . "] SQL: $sql\n", FILE_APPEND);

try {
    $result = $conn->query($sql);
    
    if (!$result) {
        file_put_contents(__DIR__ . '/debug_homepage.log', "[" . date('Y-m-d H:i:s') . "] Query FAILED: " . $conn->error . "\n", FILE_APPEND);
        throw new Exception('Query failed: ' . $conn->error);
    }
    
    file_put_contents(__DIR__ . '/debug_homepage.log', "[" . date('Y-m-d H:i:s') . "] Query successful, rows: " . $result->num_rows . "\n", FILE_APPEND);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'query_failed', 'message' => $e->getMessage()]);
    exit;
}

/* ===== Format response ===== */
$posts = [];
while ($row = $result->fetch_assoc()) {
    foreach (['image_paths','utils','tags','roommates'] as $field) {
        if (!empty($row[$field])) {
            $row[$field] = array_values(array_filter(array_map('trim', explode(',', $row[$field]))));
        } else {
            $row[$field] = [];
        }
    }
    $row['sqFT'] = floatval($row['sqFT'] ?? 0.0);
    $row['closed'] = (int) ($row['closed'] ?? 0); // Ensure 'closed' is present and an integer (0 or 1)
    $posts[] = $row;
}

$conn->close();

file_put_contents(__DIR__ . '/debug_homepage.log', "[" . date('Y-m-d H:i:s') . "] Returning " . count($posts) . " posts\n", FILE_APPEND);

/* ===== Output ===== */
echo json_encode(['ok' => true, 'data' => $posts], JSON_PRETTY_PRINT);
exit;
?>