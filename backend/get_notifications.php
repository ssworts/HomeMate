<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

//Login info for db
$servername = "localhost";
$username = **REMOVED_USER**;
$password = **REMOVED_PASS**;
$db_name = "**REMOVED_DB**";


session_start();

//Create db connection
$conn = mysqli_connect($servername, $username, $password, $db_name);

if(!$conn)
{
	$response = ['message' => 'An Error has occured (26). Please try again later'];
	echo json_encode($response);
	exit;
}

//TOOD: Make sure that we have the id set first
// 1. Cast the session ID to an integer before use
$sessionID = (int)$_SESSION['user_id'];
//echo json_encode($sessionID);
//exit;

// --- STEP 1: Check if the ID exists ---

// Prepare the SELECT statement
$stmt = $conn->prepare("SELECT 1 FROM notifications WHERE id = ?");

// Use "i" for integer binding
$stmt->bind_param("i", $sessionID); 

// Execute the SELECT query
$stmt->execute();
$stmt->store_result();

// --- STEP 2: Conditional Action ---

//This is the case where the ID already exists we just get the notif list
if ($stmt->num_rows > 0) {
    // ID EXISTS: Simply close the statement and respond
    $stmt->close();


    //get notifs
    $stmt = $conn->prepare("SELECT notifs FROM notifications WHERE id = ?");
    $stmt->bind_param("i", $sessionID);
    $stmt->execute();

    // Bind the result to a variable
    $stmt->bind_result($notifs_string);

    // Fetch the result
    $stmt->fetch();
    $stmt->close();

    // Check if the string is empty before attempting to split
    if (!empty($notifs_string)) {
    
        // Split the string by comma, creating a PHP array
        $notifs_array = explode(',', $notifs_string);
    
        // Optional: Use array_map to trim whitespace from each item
        $notifs_array = array_map('trim', $notifs_array);
    
        // Optional: Remove any empty elements that might result from trailing/double commas
        $notifs_array = array_filter($notifs_array);
    
    } 
    else 
        {
            // If the database value was empty, initialize an empty array
            $notifs_array = [];
        }


    // Convert the PHP array into a JSON array string
    $json_output = json_encode($notifs_array);

    // Prepare the response for the client
    $response = [
        'message' => 'Notifications retrieved successfully',
        'notifications' => $json_output // This holds the JSON array string
    ];

    // Output the final JSON response
    echo json_encode($notifs_array);

    // Don't forget to close the connection
    $conn->close();



    
    //$response = ['message' => 'ID is in table'];
    //echo json_encode($response);

} 

else 
{
    // ID DOES NOT EXIST: Proceed to insert it
    
    $stmt->close(); // Close the SELECT statement first

    // Prepare the INSERT statement
    $stmt = $conn->prepare("INSERT INTO notifications (id) VALUES (?)");
    
    // Check for prepare error
    if ($stmt === false) {
        $response = ['message' => 'Prepare failed: ' . $conn->error];
        echo json_encode($response);
        $conn->close();
        exit;
    }

    // Bind the parameter (use "i" again)
    $stmt->bind_param("i", $sessionID); 

    // Execute the INSERT query
    if ($stmt->execute()) {
        $response = ['message' => 'ID added to table successfully'];
    } else {
        $response = ['message' => 'Insert failed: ' . $stmt->error];
    }
    
    $stmt->close();
    $conn->close();
    echo json_encode($response);
}

// Ensure the connection is closed at the end of every execution path
//if (isset($conn) && $conn) {
 //   $conn->close();
//}
?>
