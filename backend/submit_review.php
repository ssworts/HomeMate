<?php
// backend/submit_review.php

session_start();

header("Content-Type: application/json");

// --- Require logged-in user ---
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "You must be logged in to leave a review."]);
    exit;
}

$current_user_id = (int) $_SESSION['user_id'];

// --- Only allow POST with JSON body ---
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Invalid request method."]);
    exit;
}

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid JSON body."]);
    exit;
}

$post_id = isset($data['post_id']) ? (int) $data['post_id'] : 0;
$ratings = isset($data['ratings']) && is_array($data['ratings']) ? $data['ratings'] : [];
$text    = isset($data['text']) ? trim($data['text']) : "";

// Basic validation
if ($post_id <= 0) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing or invalid post_id."]);
    exit;
}

// --- DB credentials (same as view_listing.php) ---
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
    echo json_encode(["success" => false, "message" => "DB connection failed"]);
    exit;
}

// --- Make sure post exists and is not closed ---
$checkStmt = $pdo->prepare("SELECT post_id, creator, closed FROM posts WHERE post_id = ? LIMIT 1");
$checkStmt->execute([$post_id]);
$postRow = $checkStmt->fetch();

if (!$postRow) {
    http_response_code(404);
    echo json_encode(["success" => false, "message" => "Listing not found."]);
    exit;
}

// We still block reviews on closed listings (for everyone)
if ((int)$postRow['closed'] === 1) {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "This listing is closed and cannot be reviewed."]);
    exit;
}

// --- Normalize rating fields to 0–5 (or NULL if not provided) ---
function sanitize_rating($arr, $key) {
    if (!isset($arr[$key]) || $arr[$key] === "" || $arr[$key] === null) {
        return null;
    }
    $v = (int) $arr[$key];
    if ($v < 0) $v = 0;
    if ($v > 5) $v = 5;
    return $v;
}

$overall      = sanitize_rating($ratings, 'overall');
$amenities    = sanitize_rating($ratings, 'amenities');
$maintenance  = sanitize_rating($ratings, 'maintenance');
$landlord     = sanitize_rating($ratings, 'landlord');
$neighborhood = sanitize_rating($ratings, 'neighborhood');
$rent_price   = sanitize_rating($ratings, 'rent_price');
$wifi         = sanitize_rating($ratings, 'wifi');
$parking      = sanitize_rating($ratings, 'parking');

// At least one rating or some text must be present
$hasAnyRating = $overall !== null || $amenities !== null || $maintenance !== null ||
                $landlord !== null || $neighborhood !== null || $rent_price !== null ||
                $wifi !== null || $parking !== null;

if (!$hasAnyRating && $text === "") {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Please rate at least one category or write a short review."]);
    exit;
}

try {
    // Does a review from this user already exist?
    $existingStmt = $pdo->prepare("
        SELECT id
        FROM listing_reviews
        WHERE post_id = ? AND user_id = ?
        LIMIT 1
    ");
    $existingStmt->execute([$post_id, $current_user_id]);
    $existing = $existingStmt->fetch();

    if ($existing) {
        // Update existing review
        $updateStmt = $pdo->prepare("
            UPDATE listing_reviews
            SET overall = :overall,
                amenities = :amenities,
                maintenance = :maintenance,
                landlord = :landlord,
                neighborhood = :neighborhood,
                parking = :parking,
                rent_price = :rent_price,
                wifi = :wifi,
                review_text = :review_text,
                updated_at = NOW()
            WHERE id = :id
        ");

        $updateStmt->execute([
            ':overall'      => $overall,
            ':amenities'    => $amenities,
            ':maintenance'  => $maintenance,
            ':landlord'     => $landlord,
            ':neighborhood' => $neighborhood,
            ':parking'      => $parking,      // NEW
            ':rent_price'   => $rent_price,
            ':wifi'         => $wifi,
            ':review_text'  => $text !== "" ? $text : null,
            ':id'           => $existing['id'],
        ]);
    } else {
        // Insert new review
        $insertStmt = $pdo->prepare("
            INSERT INTO listing_reviews (
                post_id,
                user_id,
                overall,
                amenities,
                maintenance,
                landlord,
                neighborhood,
                parking,
                rent_price,
                wifi,
                review_text,
                created_at,
                updated_at
            ) VALUES (
                 :post_id,
                 :user_id,
                 :overall,
                 :amenities,
                 :maintenance,
                 :landlord,
                 :neighborhood,
                 :parking,
                 :rent_price,
                 :wifi,
                 :review_text,
                 NOW(),
                 NOW()
             )
        ");

        $insertStmt->execute([
            ':post_id'      => $post_id,
            ':user_id'      => $current_user_id,
            ':overall'      => $overall,
            ':amenities'    => $amenities,
            ':maintenance'  => $maintenance,
            ':landlord'     => $landlord,
            ':neighborhood' => $neighborhood,
            ':parking'      => $parking,        // NEW
            ':rent_price'   => $rent_price,
            ':wifi'         => $wifi,
            ':review_text'  => $text !== "" ? $text : null,
        ]);
    }

    echo json_encode([
        "success" => true,
        "message" => "Review submitted successfully.",
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Database error while saving review.",
    ]);
}
