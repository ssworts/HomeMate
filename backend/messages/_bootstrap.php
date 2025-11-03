<?php
/******************************************************
 * _bootstrap.php — shared session + PDO for messages
 * Mirrors update_profile.php and releases session lock.
 ******************************************************/

ini_set('display_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json; charset=utf-8');

// ---- Session auth ----
session_start();
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(["success" => false, "error" => "Not authenticated"]);
    exit;
}
$userId = (int) $_SESSION['user_id'];

/* IMPORTANT: release session file lock so concurrent
   requests (polling + sending) don't block each other. */
session_write_close();

// ---- DB creds (same as update_profile.php) ----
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
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "error" => "DB connection failed"]);
    exit;
}

function fail(int $code, string $msg) {
    http_response_code($code);
    echo json_encode(["success" => false, "error" => $msg]);
    exit;
}
