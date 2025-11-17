<?php
session_start();
header('Content-Type: application/json');

// --- Check session and post_id ---
if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'User not logged in or session expired.']);
    exit;
}

if (!isset($_POST['post_id'])) {
    echo json_encode(['success' => false, 'message' => 'Missing post_id parameter.']);
    exit;
}

// Check for status (0 or 1)
$newStatus = null;
if (isset($_POST['new_status'])) {
    $statusValue = (int)$_POST['new_status'];
    // Ensures status is strictly 0 or 1
    if ($statusValue === 0 || $statusValue === 1) {
        $newStatus = $statusValue;
    }
}

if ($newStatus === null) {
    echo json_encode(['success' => false, 'message' => 'Missing or invalid status parameter (must be 0 or 1).']);
    exit;
}

$postId = (int)$_POST['post_id'];
$currentUserId = $_SESSION['user_id'];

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
    echo json_encode(['success' => false, 'message' => 'Database connection failed.']);
    exit;
}

try {
    // 1. UPDATE posts: Set closed to the new status
    // CRITICAL: We update the post only if the post_id matches AND the logged-in user is the creator.
    $updateStmt = $pdo->prepare("
        UPDATE posts 
        SET closed = ? 
        WHERE post_id = ? AND creator = ?
    ");
    // Assuming 'creator' column holds the user ID
    $updateStmt->execute([$newStatus, $postId, $currentUserId]);

    if ($updateStmt->rowCount() === 0) {
        // Run a secondary check to distinguish between "not found" and "unauthorized"
        $authStmt = $pdo->prepare("SELECT creator FROM posts WHERE post_id = ?");
        $authStmt->execute([$postId]);
        
        if ($authStmt->rowCount() === 0) {
             throw new Exception("Post not found.");
        } else {
             throw new Exception("Unauthorized action: You are not the creator of this listing.");
        }
    }
    
    $actionMessage = ($newStatus === 1) ? 'closed' : 're-opened';

    echo json_encode(['success' => true, 'message' => 'Listing successfully ' . $actionMessage . '.']);

} catch (Exception $e) {
    error_log("Listing Status Update Error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>