<?php
// add_notification.php - A utility script to be called from other backend processes


$servername = "localhost";
$username = **REMOVED_USER**;
$password = **REMOVED_PASS**;
$dbname = "**REMOVED_DB**";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    // End execution and send an error response if connection fails
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed: " . $conn->connect_error]);
    exit();
}

/**
 * Inserts a new notification for a user into the database.
 * * @param int $target_user_id The ID of the user to notify.
 * @param string $message The content of the notification.
 * @return bool True on success, false on failure.
 */
function addNotification($target_user_id, $message) {
    global $conn; // Access the global database connection

    if (!is_numeric($target_user_id) || empty($message)) {
        error_log("Invalid input for addNotification: user_id=" . $target_user_id . ", message=" . $message);
        return false;
    }

    $sql = "INSERT INTO notifications (user_id, message, created_at, is_read) VALUES (?, ?, NOW(), 0)";
    $stmt = $conn->prepare($sql);

    if ($stmt === false) {
        error_log("addNotification failed to prepare statement: " . $conn->error);
        return false;
    }

    // 'is' means integer (user_id) and string (message)
    $stmt->bind_param("is", $target_user_id, $message); 

    if ($stmt->execute()) {
        $stmt->close();
        return true;
    } else {
        error_log("addNotification failed to execute statement: " . $stmt->error);
        $stmt->close();
        return false;
    }
}

// Example of how you might use this function in your backend:
/*
// Assume the action that triggers the notification is happening here.
$recipient_id = 5; // The user who should receive the notification
$notification_message = "Your listing was viewed by a potential buyer!";

if (addNotification($recipient_id, $notification_message)) {
    // Notification successfully added
} else {
    // Error handling
}
// Note: We do NOT close the connection here if this is included in a larger script.
// $conn->close() is typically called at the end of the main executing script.
*/
?>