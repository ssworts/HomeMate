<?php
// get_usernames_by_id.php
// Fetches usernames based on an array of user IDs provided by the frontend.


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

// Set headers for JSON output and allow POST requests from the frontend
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); 
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type'); 

// Handle pre-flight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method Not Allowed']);
    exit();
}

// Get JSON data sent from the frontend
$data = json_decode(file_get_contents('php://input'), true);

// 1. Validate Input
$user_ids = $data['user_ids'] ?? [];

if (empty($user_ids) || !is_array($user_ids)) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing or invalid user_ids array.']);
    exit();
}

global $conn;
$results = [];

try {
    // Sanitize and prepare the IDs for the SQL query
    $clean_ids = array_filter($user_ids, 'is_numeric');
    
    if (empty($clean_ids)) {
        echo json_encode([]);
        exit();
    }
    
    // Create placeholders for the IN clause (?, ?, ?)
    $placeholders = implode(',', array_fill(0, count($clean_ids), '?'));
    $types = str_repeat('i', count($clean_ids)); // 'i' for integer type

    // 🔑 CORRECTION: Changed SELECT username to SELECT name
    $sql = "SELECT id, name FROM users WHERE id IN ({$placeholders})";
    
    $stmt = $conn->prepare($sql);
    if ($stmt === false) throw new Exception("Prepare statement failed: " . $conn->error);

    // Bind parameters dynamically
    $bind_params = array_merge([$types], $clean_ids);
    $refs = [];
    foreach ($bind_params as $key => $value) {
        $refs[$key] = &$bind_params[$key];
    }
    
    call_user_func_array([$stmt, 'bind_param'], $refs);

    if (!$stmt->execute()) throw new Exception("Execution failed: " . $stmt->error);
    
    $result = $stmt->get_result();

    // Fetch all results
    while ($row = $result->fetch_assoc()) {
        $results[] = [
            'id' => (int)$row['id'],
            // 🔑 CORRECTION: Used $row['name'] instead of $row['username']
            'name' => htmlspecialchars($row['name'], ENT_QUOTES, 'UTF-8'),
        ];
    }

    $stmt->close();
    
    // 2. Send Success Response
    http_response_code(200);
    echo json_encode($results);

} catch (Exception $e) {
    http_response_code(500); // Server Error
    error_log("Username Fetch Error: " . $e->getMessage()); 
    echo json_encode(['error' => 'A server error occurred: ' . $e->getMessage()]);
}

// Close the connection
if (isset($conn)) {
    $conn->close();
}
?>