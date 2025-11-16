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

//Needs to be a get request
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); // Method Not Allowed
    echo json_encode(['message' => 'Method Not Allowed']);
    exit;
}

//Create db connection
$conn = mysqli_connect($servername, $username, $password, $db_name);

if(!$conn)
{
	$response = ['message' => 'An Error has occured (26). Please try again later'];
	echo json_encode($response);
	exit;
}



// 1. Cast the session ID to an integer before use
$sessionID = (int)$_SESSION['user_id'];

//Get the id of our current post from the request
$post_id = filter_var($_POST['post_id'],FILTER_SANITIZE_NUMBER_INT);

//Next thing to do is read all commments from the db with that post_id

  $stmt = $conn->prepare("SELECT * FROM comments WHERE post_id = ?");
    $stmt->bind_param("i", $post_id);
    $stmt->execute();

   // Get the result set
$result = $stmt->get_result();

// Loop through all rows and add them to the array
while ($row = $result->fetch_assoc()) {
    $comments_array[] = $row;
}

$stmt->close();
$conn->close(); // Close the connection as a good practice

// Encode the full array of comments
echo json_encode($comments_array);


//TODO: just need to create a json array out of all of this data
// that conforms to the frontend standard. This should be easy enough
// so I'll finish that up tonight

?>