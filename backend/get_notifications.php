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

// Prepare the SQL statement to select unread messages for the user
$sql = "SELECT message FROM notifications WHERE user_id = ? AND is_read = 0 ORDER BY created_at DESC";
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

    // Fetch the messages and add them to the array
    while ($row = $result->fetch_assoc()) {
        // The React component expects an array of strings
        $notifications[] = $row['message']; 
    }

    // Return the notifications as a JSON array
    echo json_encode($notifications);

    // OPTIONAL: Mark them as read after retrieval 
    // This is often better done on a separate 'dismiss' action, 
    // but here is how you would update if you wanted to mark as read upon fetch:
    /*
    $update_sql = "UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0";
    $update_stmt = $conn->prepare($update_sql);
    $update_stmt->bind_param("i", $user_id);
    $update_stmt->execute();
    $update_stmt->close();
    */

} else {
    http_response_code(500);
    echo json_encode(["error" => "Failed to execute statement: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>