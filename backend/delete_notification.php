<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// 1. Database Connection Details - REPLACE THESE WITH YOUR ACTUAL CREDENTIALS
$servername = "localhost";
$username = **REMOVED_USER**;
$password = **REMOVED_PASS**;
$dbname = "**REMOVED_DB**";

// 2. Check for HTTP method
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); // Method Not Allowed
    echo json_encode(["status" => "error", "message" => "Only POST method is allowed."]);
    exit();
}

// 3. Connect to the database
$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500); // Internal Server Error
    echo json_encode(["status" => "error", "message" => "Connection failed: " . $conn->connect_error]);
    exit();
}

// 4. Get the POST data
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// Check if the required 'id' is present
if (!isset($data['id'])) {
    http_response_code(400); // Bad Request
    echo json_encode(["status" => "error", "message" => "Notification ID is missing."]);
    $conn->close();
    exit();
}

// 5. Sanitize and prepare the ID
$notification_id = $data['id'];

// Use prepared statements to prevent SQL injection
$stmt = $conn->prepare("DELETE FROM notifications WHERE id = ?");
$stmt->bind_param("i", $notification_id); // "i" denotes integer type

// 6. Execute the deletion query
if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        // Success: One or more rows were deleted
        http_response_code(200);
        echo json_encode(["status" => "success", "message" => "Notification with ID {$notification_id} dismissed."]);
    } else {
        // ID not found in the database
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Notification with ID {$notification_id} not found."]);
    }
} else {
    // Execution failed
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $stmt->error]);
}

// 7. Close connections
$stmt->close();
$conn->close();

?>