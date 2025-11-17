<?php
// dismiss_notification.php - UPDATED TO DELETE THE ROW

header('Content-Type: application/json');
// Allow requests from your frontend (adjust as needed for security)
header("Access-Control-Allow-Origin: *"); 

// Start the session to access user_id
session_start();

// Database connection details
$servername = "localhost";
$username = **REMOVED_USER**;
$password = **REMOVED_PASS**;
$dbname = "**REMOVED_DB**";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed: " . $conn->connect_error]);
    exit();
}

// Check if the user is logged in
if (!isset($_SESSION['user_id'])) {
    http_response_code(401); // Unauthorized
    echo json_encode(["error" => "User not authenticated."]);
    exit();
}

// Get the user ID from the session
$user_id = $_SESSION['user_id'];

// Get the notification ID from the POST request body
$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['notification_id'])) {
    http_response_code(400); // Bad Request
    echo json_encode(["error" => "Notification ID is required."]);
    exit();
}

$notification_id = (int)$data['notification_id'];

// Prepare the SQL statement to DELETE the notification record
// We include user_id in the WHERE clause to ensure a user can only delete their own notification.
$sql = "DELETE FROM notifications WHERE id = ? AND user_id = ?";
$stmt = $conn->prepare($sql);

if ($stmt === false) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to prepare statement: " . $conn->error]);
    exit();
}

// Bind the notification ID and user ID parameters
$stmt->bind_param("ii", $notification_id, $user_id);

// Execute the statement
if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        // Success: The notification was deleted
        http_response_code(200);
        echo json_encode(["success" => true, "message" => "Notification deleted successfully."]);
    } else {
        // No rows affected, likely because the ID was wrong or not for this user
        http_response_code(404);
        echo json_encode(["error" => "Notification not found or not owned by this user."]);
    }
} else {
    // Execution failed
    http_response_code(500);
    echo json_encode(["error" => "Failed to delete notification: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>