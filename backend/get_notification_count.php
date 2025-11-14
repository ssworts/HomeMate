<?php
// get_notification_count.php

header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");

session_start();

// Database connection details (Same as get_notifications.php)
$servername = "localhost";
$username = **REMOVED_USER**;
$password = **REMOVED_PASS**;
$dbname = "**REMOVED_DB**";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed"]);
    exit();
}

// Check if the user is logged in
if (!isset($_SESSION['user_id'])) {
    // If not logged in, return 0 notifications
    echo json_encode(["count" => 0]);
    exit();
}

$user_id = $_SESSION['user_id'];
$count = 0;

// Prepare the SQL statement to select the COUNT of unread messages for the user
// Assuming the table column for the notification status is 'is_read' (0 for unread)
$sql = "SELECT COUNT(id) AS unread_count FROM notifications WHERE user_id = ? AND is_read = 0";
$stmt = $conn->prepare($sql);

if ($stmt === false) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to prepare statement"]);
    exit();
}

// Bind the user_id parameter
$stmt->bind_param("i", $user_id);

// Execute the statement
if ($stmt->execute()) {
    $result = $stmt->get_result();

    if ($row = $result->fetch_assoc()) {
        $count = (int)$row['unread_count'];
    }

    // Return the count as a JSON object: {"count": N}
    echo json_encode(["count" => $count]);

} else {
    http_response_code(500);
    echo json_encode(["error" => "Failed to execute statement"]);
}

$stmt->close();
$conn->close();
?>