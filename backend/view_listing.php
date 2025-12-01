<?php
// backend/view_listing.php

// START SESSION to access $_SESSION['user_id']
session_start();

$current_user_id = $_SESSION['user_id'] ?? null;

// --- Database credentials ---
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
    echo json_encode(["error" => "DB connection failed"]);
    exit;
}

// --- Validate GET param ---
if (!isset($_GET['id'])) {
    http_response_code(400);
    echo json_encode(["error" => "Missing id parameter"]);
    exit;
}

$post_id = (int) $_GET['id'];

// Get the current user ID from the session, if set
$current_user_id = $_SESSION['user_id'] ?? null;

// --- Fetch post with creator info ---
$stmt = $pdo->prepare("
    SELECT 
        p.*, 
        u.name AS creator_name, 
        u.username AS creator_username,
        u.avatar_path AS creator_avatar
    FROM posts p
    JOIN users u ON u.id = p.creator
    WHERE p.post_id = ?
    LIMIT 1
");
$stmt->execute([$post_id]);
$postRow = $stmt->fetch();

if (!$postRow) {
    http_response_code(404);
    echo json_encode(["error" => "Post not found"]);
    exit;
}

// ==========================================================
// Block non-owners from viewing closed listings
// ==========================================================
$is_closed = $postRow['closed'] == 1;
$is_creator = $current_user_id && ($current_user_id == $postRow['creator']);

if ($is_closed && !$is_creator) {
    http_response_code(404);
    echo json_encode(["error" => "Listing is closed and you are not the creator."]);
    exit;
}
// ==========================================================

// Add viewer's id to response
$postRow['viewer_session_id'] = $current_user_id;

// --- Decode list-type columns ---
if (!empty($postRow['image_paths'])) {
    $postRow['image_paths'] = explode(',', $postRow['image_paths']);
}
if (!empty($postRow['utils'])) {
    $postRow['utils'] = explode(',', $postRow['utils']);
}
if (!empty($postRow['tags'])) {
    $postRow['tags'] = explode(',', $postRow['tags']);
}
if (!empty($postRow['roommates'])) {
    $postRow['roommates'] = explode(',', $postRow['roommates']);
}

// ----------------------------------------------------------
// NEW: Aggregate ratings + fetch individual reviews
// ----------------------------------------------------------

try {
    // 1) Averages for the header
    $avgStmt = $pdo->prepare("
        SELECT
            AVG(overall)      AS overall_rating,
            AVG(amenities)    AS amenities_rating,
            AVG(maintenance)  AS maintenance_rating,
            AVG(landlord)     AS landlord_rating,
            AVG(neighborhood) AS neighborhood_rating,
            AVG(parking)      AS parking_rating,
            AVG(rent_price)   AS rent_price_rating,
            AVG(wifi)         AS wifi_rating,
            COUNT(*)          AS review_count
        FROM listing_reviews
        WHERE post_id = ?
    ");
    $avgStmt->execute([$post_id]);
    $avgRow = $avgStmt->fetch();

    if ($avgRow) {
        // numeric or null – React will format as needed
        $postRow['overall_rating']      = $avgRow['overall_rating']      !== null ? (float) $avgRow['overall_rating']      : null;
        $postRow['amenities_rating']    = $avgRow['amenities_rating']    !== null ? (float) $avgRow['amenities_rating']    : null;
        $postRow['maintenance_rating']  = $avgRow['maintenance_rating']  !== null ? (float) $avgRow['maintenance_rating']  : null;
        $postRow['landlord_rating']     = $avgRow['landlord_rating']     !== null ? (float) $avgRow['landlord_rating']     : null;
        $postRow['neighborhood_rating'] = $avgRow['neighborhood_rating'] !== null ? (float) $avgRow['neighborhood_rating'] : null;
        $postRow['parking_rating']      = $avgRow['parking_rating']      !== null ? (float) $avgRow['parking_rating']      : null;  // NEW
        $postRow['rent_price_rating']   = $avgRow['rent_price_rating']   !== null ? (float) $avgRow['rent_price_rating']   : null;
        $postRow['wifi_rating']         = $avgRow['wifi_rating']         !== null ? (float) $avgRow['wifi_rating']         : null;

        $postRow['review_count'] = (int) $avgRow['review_count'];
    } else {
        $postRow['overall_rating']      = null;
        $postRow['amenities_rating']    = null;
        $postRow['maintenance_rating']  = null;
        $postRow['landlord_rating']     = null;
        $postRow['neighborhood_rating'] = null;
        $postRow['parking_rating']      = null;  // NEW
        $postRow['rent_price_rating']   = null;
        $postRow['wifi_rating']         = null;
        $postRow['review_count']        = 0;
    }

    // 2) Individual reviews (for the cards)
    $revStmt = $pdo->prepare("
        SELECT
            r.id,
            r.review_text AS text,
            r.overall     AS stars,
            DATE_FORMAT(r.created_at, '%b %Y') AS created_at,
            ''           AS location,
            ''           AS stay_summary,
            CONCAT('@', COALESCE(u.name, CONCAT('User', u.id))) AS author_name,
            u.avatar_path AS avatar_url
        FROM listing_reviews r
        JOIN users u ON u.id = r.user_id
        WHERE r.post_id = ?
        ORDER BY r.created_at DESC
    ");

    $revStmt->execute([$post_id]);
    $reviews = $revStmt->fetchAll();

    $postRow['reviews'] = $reviews;

} catch (PDOException $e) {
    // If review queries fail, we still want to show the listing.
    $postRow['overall_rating']      = null;
    $postRow['amenities_rating']    = null;
    $postRow['maintenance_rating']  = null;
    $postRow['landlord_rating']     = null;
    $postRow['neighborhood_rating'] = null;
    $postRow['parking_rating']      = null;   // NEW
    $postRow['rent_price_rating']   = null;
    $postRow['wifi_rating']         = null;
    $postRow['review_count']        = 0;
    $postRow['reviews']             = [];
}

// ----------------------------------------------------------

header('Content-Type: application/json');
echo json_encode($postRow);
?>
