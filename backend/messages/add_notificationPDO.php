<?php
// add_notification.php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

/**
 * Inserts a new notification for a user into the database using PDO.
 * * NOTE: This function requires the PDO connection object ($pdo) 
 * to be passed from the calling script.
 * * @param PDO $pdo The existing database connection object.
 * @param int $target_user_id The ID of the user to notify (recipient).
 * @param string $message The content of the notification.
 * @return bool True on success, false on failure.
 */
function addNotification(PDO $pdo, $target_user_id, $message) {
    if (!is_numeric($target_user_id) || empty($message)) {
        error_log("Invalid input for addNotification: user_id=" . $target_user_id);
        return false;
    }

    try {
        // SQL to insert the notification. UTC_TIMESTAMP() is used for consistency.
        $sql = "INSERT INTO notifications (user_id, message, created_at, is_read) 
                VALUES (?, ?, UTC_TIMESTAMP(), 0)";
        $stmt = $pdo->prepare($sql);
        
        // Execute the statement with the user ID and message
        $stmt->execute([$target_user_id, $message]); 
        return true;
        
    } catch (Throwable $e) {
        // Log any database or execution errors
        error_log("addNotification failed: " . $e->getMessage());
        return false;
    }
}

// IMPORTANT: No database connection code (like new mysqli or new PDO) is included here. 
// It relies entirely on the calling script (e.g., post_comment.php) to provide $pdo.
?>