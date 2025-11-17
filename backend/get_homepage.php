<?php
/**
 * get_homepage.php — unified version
 * Supports:
 * - scope=public | mine
 * - Optional filters: minPrice, maxPrice, bedrooms, bathrooms, minSqft, maxSqft
 * - Optional q=... text search (title, addr)
 * - Session user filtering for "mine"
 */

ini_set('display_errors', 1);
error_reporting(E_ALL);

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

/* ===== DB connection ===== */
$DB_HOST = "localhost";
$DB_USER = **REMOVED_USER**;
$DB_PASS = **REMOVED_PASS**;
$DB_NAME = "**REMOVED_DB**";

$conn = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);
if ($conn->connect_error) {
  http_response_code(500);
  echo json_encode(['message' => 'Database connection failed']);
  exit;
}
$conn->set_charset("utf8mb4");

/* ===== Inputs ===== */
$scope     = strtolower($_GET['scope'] ?? 'public');
$q         = trim($_GET['q'] ?? '');
$minPrice  = $_GET['minPrice']  ?? '';
$maxPrice  = $_GET['maxPrice']  ?? '';
$bedrooms  = $_GET['bedrooms']  ?? '';
$bathrooms = $_GET['bathrooms'] ?? '';
$minSqft   = $_GET['minSqft']   ?? '';
$maxSqft   = $_GET['maxSqft']   ?? '';
$debug     = isset($_GET['debug']) ? (int)$_GET['debug'] : 0;

/* ===== Detect session user ===== */
$SESSION_KEYS = ['user_id','id','session_id','uid','userid'];
$user_id = null;
foreach ($SESSION_KEYS as $key) {
  if (!empty($_SESSION[$key])) {
    $user_id = (int)$_SESSION[$key];
    break;
  }
}
if ($debug && isset($_GET['force_user_id'])) {
  $user_id = (int)$_GET['force_user_id'];
}

/* ===== Build dynamic WHERE ===== */
$where = [];

if ($scope === 'mine') {
  if (!$user_id) {
    http_response_code(401);
    echo json_encode(['message' => 'Not authenticated for scope=mine']);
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
$sql = "SELECT post_id, title, rent, bed, bath, addr, image_paths, utils, tags, roommates, creator, sqFT, description, closed
        FROM posts
        $where_sql
        ORDER BY post_id DESC";

$result = $conn->query($sql);
if (!$result) {
  http_response_code(500);
  echo json_encode(['message' => 'Query failed', 'error' => $conn->error]);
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
  $posts[] = $row;
}

$conn->close();

/* ===== Debug helper ===== */
if ($debug) {
  echo json_encode([
    'meta' => [
      'scope' => $scope,
      'session_user' => $user_id,
      'count' => count($posts)
    ],
    'data' => $posts
  ], JSON_PRETTY_PRINT);
  exit;
}

/* ===== Output ===== */
echo json_encode($posts, JSON_PRETTY_PRINT);
exit;
?>