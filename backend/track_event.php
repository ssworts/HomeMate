<?php
// backend/track_event.php - WORKS FOR ALL USERS

ini_set('display_errors', 0);
error_reporting(E_ALL);

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["ok" => false, "error" => "method_not_allowed"]);
    exit;
}

// Include database settings
if (!file_exists(__DIR__ . "/settings.php")) {
    http_response_code(500);
    echo json_encode(["ok" => false, "error" => "settings_missing"]);
    exit;
}

include_once __DIR__ . "/settings.php";

if (!isset($conn) || !$conn) {
    http_response_code(500);
    echo json_encode(["ok" => false, "error" => "database_connection_failed"]);
    exit;
}

// Get JSON input
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["ok" => false, "error" => "invalid_json"]);
    exit;
}

// Extract parameters
$eventType = $data['event_type'] ?? '';
$postId = isset($data['post_id']) ? (int)$data['post_id'] : 0;
$targetUserId = isset($data['target_user_id']) ? (int)$data['target_user_id'] : null;

// Validate required fields
if (empty($eventType)) {
    http_response_code(400);
    echo json_encode(["ok" => false, "error" => "missing_event_type"]);
    exit;
}

if ($postId <= 0 && ($eventType === 'listing_click' || $eventType === 'profile_view')) {
    http_response_code(400);
    echo json_encode(["ok" => false, "error" => "missing_post_id", "received_post_id" => $postId]);
    exit;
}

// Get session user ID if available
session_start();
$SESSION_KEYS = ['user_id', 'id', 'session_id', 'uid', 'userid'];
$userId = null;
foreach ($SESSION_KEYS as $key) {
    if (!empty($_SESSION[$key])) {
        $userId = (int)$_SESSION[$key];
        break;
    }
}

// Get IP address
$ipAddress = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
if (isset($_SERVER['HTTP_X_FORWARDED_FOR'])) {
    $ipAddress = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'])[0];
}
$ipAddress = trim($ipAddress);

// For profile_view, validate target_user_id
if ($eventType === 'profile_view' && (!$targetUserId || $targetUserId <= 0)) {
    http_response_code(400);
    echo json_encode([
        "ok" => false, 
        "error" => "missing_target_user_id",
        "received_target_user_id" => $targetUserId
    ]);
    exit;
}

// Insert the event - user_id can be NULL for anonymous users
$insertQuery = "
    INSERT INTO listing_analytics_events 
    (event_type, post_id, user_id, target_user_id, ip_address, created_at) 
    VALUES (?, ?, ?, ?, ?, NOW())
";

$stmt = $conn->prepare($insertQuery);
if (!$stmt) {
    http_response_code(500);
    echo json_encode([
        "ok" => false, 
        "error" => "prepare_failed",
        "message" => $conn->error
    ]);
    exit;
}

// Bind parameters - user_id can be NULL
$stmt->bind_param(
    "siiss", 
    $eventType, 
    $postId, 
    $userId, 
    $targetUserId, 
    $ipAddress
);

if ($stmt->execute()) {
    $eventId = $stmt->insert_id;
    $stmt->close();
    $conn->close();
    
    echo json_encode([
        "ok" => true,
        "event_id" => $eventId,
        "event_type" => $eventType,
        "post_id" => $postId,
        "tracking_user_id" => $userId, // Who clicked
        "target_user_id" => $targetUserId, // Whose profile was viewed
        "ip_address" => $ipAddress
    ]);
} else {
    $error = $stmt->error;
    $stmt->close();
    $conn->close();
    
    http_response_code(500);
    echo json_encode([
        "ok" => false,
        "error" => "insert_failed",
        "message" => $error
    ]);
}
?>