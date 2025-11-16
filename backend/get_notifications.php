<?php
// get_notifications.php

header('Content-Type: application/json');
// Allow requests from your frontend (adjust as needed for security)
header("Access-Control-Allow-Origin: *"); 

// Start the session to access user_id
session_start();

// Include the database connection file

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







// Check if the user is logged in
if (!isset($_SESSION['user_id'])) {
    http_response_code(401); // Unauthorized
    echo json_encode(["error" => "User not authenticated."]);
    exit();
}

$user_id = $_SESSION['user_id'];
$notifications = [];

// Prepare the SQL statement to select UNREAD messages for the user, 
// including the notification ID for the frontend.
// The frontend will now use 'id' instead of a local index.
$sql = "SELECT id, message, is_read FROM notifications WHERE user_id = ? ORDER BY created_at DESC";
$stmt = $conn->prepare($sql);

if ($stmt === false) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to prepare statement: " . $conn->error]);
    exit();
}

// Bind the user_id parameter
$stmt->bind_param("i", $user_id);

// Execute the statement
if ($stmt->execute()) {
    $result = $stmt->get_result();

    // Fetch the ID, message, and is_read status
    while ($row = $result->fetch_assoc()) {
        // Now sending an array of objects with id and message
        $notifications[] = [
            'id' => $row['id'],
            'message' => $row['message'],
            // Send is_read status if it exists, but the frontend currently simulates it.
            // Sending it now prepares the frontend for using the real status later.
            'is_read' => (bool)$row['is_read']
        ];
    }

    // Return the notifications as a JSON array of objects
    echo json_encode($notifications);

} else {
    http_response_code(500);
    echo json_encode(["error" => "Failed to execute statement: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>