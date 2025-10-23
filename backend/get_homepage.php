<?php
/**
 * get_homepage.php — returns a list of posts for the homepage
 * - Supports scope=public | mine
 * - Optional q=... text search over title/addr
 * - When scope=mine, requires a session user id
 *
 * Response: JSON array of posts
 *   Each post has: post_id, title, rent, bed, bath, addr, image_paths (array), utils (array), tags (array), roommates (array), creator
 */

ini_set('display_errors', 1);
error_reporting(E_ALL);

/* ===== CORS / Headers ===== */
header("Content-Type: application/json");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  header("Access-Control-Allow-Origin: *");
  header("Access-Control-Allow-Methods: GET, OPTIONS");
  header("Access-Control-Allow-Headers: Content-Type");
  http_response_code(204);
  exit;
}
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

/* ===== Session ===== */
session_start();

/* ===== DB ===== */
$DB_HOST = "localhost";
$DB_USER = **REMOVED_USER**;
$DB_PASS = **REMOVED_PASS**;
$DB_NAME = "**REMOVED_DB**";

/* ===== CONFIG ===== */
$POSTS_TABLE   = 'posts';
$OWNER_COLUMN  = 'creator';          // INT referencing users.id
$SESSION_KEYS  = ['user_id','id','session_id','uid','userid']; // try in this order

/* ===== Method guard ===== */
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
  http_response_code(405);
  echo json_encode(['message' => 'Method Not Allowed']);
  exit;
}

/* ===== Connect ===== */
$conn = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);
if ($conn->connect_error) {
  http_response_code(500);
  echo json_encode(['message' => 'Database connection error']);
  exit;
}
$conn->set_charset('utf8mb4');

/* ===== Inputs ===== */
$scope = isset($_GET['scope']) ? strtolower(trim($_GET['scope'])) : 'public';
$q     = isset($_GET['q']) ? trim($_GET['q']) : '';
$debug = isset($_GET['debug']) ? (int)$_GET['debug'] : 0;

/* ===== Session user detection ===== */
$user_id = null;
foreach ($SESSION_KEYS as $key) {
  if (!empty($_SESSION[$key])) {
    $user_id = (int)$_SESSION[$key];
    break;
  }
}

/* (Dev helper) allow ?force_user_id=X when debug=1 to test "mine" quickly */
if ($debug && isset($_GET['force_user_id'])) {
  $user_id = (int)$_GET['force_user_id'];
}

/* ===== Build query ===== */
try {
  $sql = '';
  $stmt = null;

  if ($scope === 'mine') {
    // Require session user id
    if (!$user_id) {
      http_response_code(401);
      echo json_encode([
        'message' => 'Not authenticated (no session user id for scope=mine)',
        'hint'    => 'Log in first, or call with ?debug=1&force_user_id=YOUR_ID while testing'
      ], JSON_PRETTY_PRINT);
      $conn->close();
      exit;
    }

    if ($q === '') {
      $sql = "SELECT post_id, title, rent, bed, bath, addr, image_paths, utils, tags, roommates, {$OWNER_COLUMN} AS creator
              FROM {$POSTS_TABLE}
              WHERE {$OWNER_COLUMN} = ?
              ORDER BY post_id DESC";
      $stmt = $conn->prepare($sql);
      if (!$stmt) throw new Exception('prepare failed (mine, no q)');
      $stmt->bind_param("i", $user_id);

    } else {
      $like = "%".$q."%";
      $sql = "SELECT post_id, title, rent, bed, bath, addr, image_paths, utils, tags, roommates, {$OWNER_COLUMN} AS creator
              FROM {$POSTS_TABLE}
              WHERE {$OWNER_COLUMN} = ?
                AND (title LIKE ? OR addr LIKE ?)
              ORDER BY post_id DESC";
      $stmt = $conn->prepare($sql);
      if (!$stmt) throw new Exception('prepare failed (mine, q)');
      $stmt->bind_param("iss", $user_id, $like, $like);
    }

  } else { // public
    if ($q === '') {
      $sql = "SELECT post_id, title, rent, bed, bath, addr, image_paths, utils, tags, roommates, {$OWNER_COLUMN} AS creator
              FROM {$POSTS_TABLE}
              ORDER BY post_id DESC";
      $stmt = $conn->prepare($sql);
      if (!$stmt) throw new Exception('prepare failed (public, no q)');

    } else {
      $like = "%".$q."%";
      $sql = "SELECT post_id, title, rent, bed, bath, addr, image_paths, utils, tags, roommates, {$OWNER_COLUMN} AS creator
              FROM {$POSTS_TABLE}
              WHERE (title LIKE ? OR addr LIKE ?)
              ORDER BY post_id DESC";
      $stmt = $conn->prepare($sql);
      if (!$stmt) throw new Exception('prepare failed (public, q)');
      $stmt->bind_param("ss", $like, $like);
    }
  }

  /* ===== Execute & shape rows ===== */
  $stmt->execute();
  $res = $stmt->get_result();

  $posts = [];
  while ($row = $res->fetch_assoc()) {
    // If these columns are stored as comma-separated strings, convert to arrays
    $row['image_paths'] = isset($row['image_paths']) && $row['image_paths'] !== ''
      ? array_values(array_filter(array_map('trim', explode(',', (string)$row['image_paths']))))
      : [];

    $row['utils'] = isset($row['utils']) && $row['utils'] !== ''
      ? array_values(array_filter(array_map('trim', explode(',', (string)$row['utils']))))
      : [];

    $row['tags'] = isset($row['tags']) && $row['tags'] !== ''
      ? array_values(array_filter(array_map('trim', explode(',', (string)$row['tags']))))
      : [];

    $row['roommates'] = isset($row['roommates']) && $row['roommates'] !== ''
      ? array_values(array_filter(array_map('trim', explode(',', (string)$row['roommates']))))
      : [];

    $posts[] = $row;
  }

  $stmt->close();
  $conn->close();

  if ($debug) {
    echo json_encode([
      'meta' => [
        'scope'   => $scope,
        'session' => [
          'user_id'    => $_SESSION['user_id']   ?? null,
          'id'         => $_SESSION['id']        ?? null,
          'session_id' => $_SESSION['session_id']?? null,
          'email'      => $_SESSION['email']     ?? null,
          'username'   => $_SESSION['username']  ?? null,
        ],
        'using_user_id' => $user_id,
        'count'  => count($posts)
      ],
      'data' => $posts
    ], JSON_PRETTY_PRINT);
    exit;
  }

  echo json_encode($posts, JSON_PRETTY_PRINT);
  exit;

} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['message' => 'Server error', 'detail' => $e->getMessage()]);
  if ($conn && $conn->ping()) $conn->close();
  exit;
}
