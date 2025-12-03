<?php
// backend/get_listing_totals.php - ROBUST VERSION

// Error handling
ini_set('display_errors', 0); // Don't show errors in production
error_reporting(E_ALL);

// Start output buffering to prevent accidental output
ob_start();

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Function to return JSON and exit cleanly
function jsonExit($data, $statusCode = 200) {
    ob_clean(); // Clear any accidental output
    http_response_code($statusCode);
    echo json_encode($data, JSON_PRETTY_PRINT);
    exit;
}

// Include database settings
if (!file_exists(__DIR__ . "/settings.php")) {
    jsonExit([
        "ok" => false,
        "error" => "settings_file_missing"
    ], 500);
}

try {
    include_once __DIR__ . "/settings.php";
} catch (Exception $e) {
    jsonExit([
        "ok" => false,
        "error" => "settings_load_failed",
        "message" => $e->getMessage()
    ], 500);
}

// Check database connection
if (!isset($conn) || !$conn) {
    jsonExit([
        "ok" => false,
        "error" => "database_connection_missing"
    ], 500);
}

// Get parameters
$postId   = isset($_GET['post_id'])   ? (int)$_GET['post_id']   : 0;
$authorId = isset($_GET['author_id']) ? (int)$_GET['author_id'] : 0;

if ($postId <= 0) {
    jsonExit([
        "ok" => false,
        "error" => "missing_post_id",
        "received" => $_GET
    ], 400);
}

/* ---------------- Listing clicks ---------------- */
$listingClicks = 0;
$clickQuery = "SELECT COUNT(*) AS c FROM listing_analytics_events WHERE post_id = ? AND event_type = 'listing_click'";

if ($stmt = $conn->prepare($clickQuery)) {
    $stmt->bind_param("i", $postId);
    if ($stmt->execute()) {
        $stmt->bind_result($listingClicks);
        $stmt->fetch();
    }
    $stmt->close();
}

/* ---------------- Comments ---------------- */
$commentCount = 0;
$commentQuery = "SELECT COUNT(*) AS c FROM comments WHERE post_id = ?";

if ($stmt = $conn->prepare($commentQuery)) {
    $stmt->bind_param("i", $postId);
    if ($stmt->execute()) {
        $stmt->bind_result($commentCount);
        $stmt->fetch();
    }
    $stmt->close();
}

/* ---------------- Profile views ---------------- */
$profileViews = 0;

if ($authorId > 0) {
    $profileQuery = "SELECT COUNT(*) AS c FROM listing_analytics_events WHERE target_user_id = ? AND event_type = 'profile_view'";
    
    if ($stmt = $conn->prepare($profileQuery)) {
        $stmt->bind_param("i", $authorId);
        if ($stmt->execute()) {
            $stmt->bind_result($profileViews);
            $stmt->fetch();
        }
        $stmt->close();
    }
}

/* ---------------- Response ---------------- */
jsonExit([
    "ok"             => true,
    "listing_clicks" => (int)$listingClicks,
    "comments"       => (int)$commentCount,
    "profile_views"  => (int)$profileViews,
]);
?>