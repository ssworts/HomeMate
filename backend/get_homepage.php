<?php
// At the very top, BEFORE any other code:
ini_set('display_errors', 0);  // Change from 1 to 0
error_reporting(0);            // Change from E_ALL to 0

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
  $where[] = "creator = " . intval($user_id);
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
        p.post_id,
        p.title,
        p.rent,
        p.bed,
        p.bath,
        p.addr,
        p.image_paths,
        p.utils,
        p.tags,
        p.roommates,
        p.creator,
        p.sqFT,
        p.description,
        p.creator AS owner_id,
        p.creator AS user_id,   
        u.first_name,
        u.last_name
    FROM posts p
    JOIN users u ON p.creator = u.id
    $where_sql
    ORDER BY p.post_id DESC
";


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
