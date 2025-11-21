<?php

//We want to read the form data and send it to a new database called posts

//we need to store postId (increment), poster ID, 

//Track the session created from login and use that as the posterID


//It looks like I can just read the token from the user and then
//find who they are in the db from the token
//This does seem to be the way to do this

//should include a list of preferences in the listing
//PostID (incrementing)
// Some kind of array of : (prefered gender,pet_friendly,no_smoking,age)
// Include description of post
// Need a way to include images But that may be a later problem
// obviously post_id from token (make sure it doesn't expire though)
//Then something about messages
// exiry-date for messages

//Last 2 might be better handled in pure php as a json repsonse

//Need these fields Title, Rent, Address, Photos, Utilities, Bedrooms, Bathrooms, Size of House, Description, Tags, People Currently Living, Landlord Rating + Comments


header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");


$entry_valid = true;

//Use this to be able to read session variables
session_start();

$servername = "localhost";
$username = **REMOVED_USER**;
$password = **REMOVED_PASS**;
$dbname = "**REMOVED_DB**";

// Check if a POST request was made
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); 
    echo json_encode(['message' => 'Method Not Allowed']);
    exit;
}

// Validate fields
if(empty($_POST['title'])) { $entry_valid = false; }
else if(empty($_POST['rent'])) { $entry_valid = false; }
else if(empty($_POST['address'])) { $entry_valid = false; }
else if(empty($_POST['bedrooms'])) { $entry_valid = false; }
else if(empty($_POST['bathrooms'])) { $entry_valid = false; }
else if(empty($_POST['square_foot'])) { $entry_valid = false; }
else if(empty($_POST['description'])) { $entry_valid = false; }

if(!$entry_valid) {
    $response = ['message' => 'Invalid Form Data'];
    echo json_encode($response);
    exit;
}

$title = filter_var($_POST['title'],FILTER_SANITIZE_STRING);
$rent = filter_var($_POST['rent'],FILTER_SANITIZE_NUMBER_FLOAT, FILTER_FLAG_ALLOW_FRACTION);
if($rent < 0.0) {
    $response = ['message' => 'Invalid rent value'];
    echo json_encode($response);
    exit;
}

$addr = filter_var($_POST['address'],FILTER_SANITIZE_STRING);

$utils_array = $_POST['utilities'] ?? [];
$utils = implode(",",$utils_array);

$bed = filter_var($_POST['bedrooms'],FILTER_SANITIZE_NUMBER_INT);
if($bed < 0) {
    $response = ['message' => 'Invalid bedroom value'];
    echo json_encode($response);
    exit;
}

$bath = filter_var($_POST['bathrooms'],FILTER_SANITIZE_NUMBER_INT);
if($bath < 0) {
    $response = ['message' => 'Invalid bathroom value'];
    echo json_encode($response);
    exit;
}

$sqFT = filter_var($_POST['square_foot'],FILTER_SANITIZE_NUMBER_FLOAT, FILTER_FLAG_ALLOW_FRACTION);
if($sqFT < 0.0) {
    $response = ['message' => 'Invalid square footage'];
    echo json_encode($response);
    exit;
}

$description = filter_var($_POST['description'],FILTER_SANITIZE_STRING);

$tags_array = $_POST['tags'] ?? [];
$tags = implode(",",$tags_array);

$roommates_array = $_POST['roommates'] ?? [];
$roommates = implode(",",$roommates_array);

$llRating = filter_var($_POST['landlord_rating'],FILTER_SANITIZE_NUMBER_INT);
if($llRating < 0 || $llRating > 5) {
    $response = ['message' => 'Invalid Land Lord Rating'];
    echo json_encode($response);
    exit;
}

$comments = filter_var($_POST['comments'],FILTER_SANITIZE_STRING);

// Image handling
$image_paths = "";

if(empty($_SESSION['user_id'])) {
    $response = ['message' => 'Invalid Session ID, Please Log In Again'];
    echo json_encode($response);
    exit;
}

$sessionID = $_SESSION['user_id'];

if($sessionID === "") {
    $response = ['message' => 'Invalid Session ID, Please Log In Again'];
    echo json_encode($response);
    exit;
}

if($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_FILES['images'])) {

    $abs_path = "/CSE442/2025-Fall/cse-442d/uploads/postPhotos/";

    $uploadDirectory = '../uploads/postPhotos/';

    $fileNames = $_FILES['images']['name'];
    $tmpNames = $_FILES['images']['tmp_name'];
    $fileErrors = $_FILES['images']['error'];
    $fileSizes = $_FILES['images']['size'];

    for ($i = 0; $i < count($fileNames); $i++) {

        $fileName = $fileNames[$i];
        $tmpName = $tmpNames[$i];
        $fileError = $fileErrors[$i];
        $fileSize = $fileSizes[$i];

        if ($fileError === UPLOAD_ERR_OK) {

            $fileInfo = pathinfo($fileName);
            $fileExt = $fileInfo['extension'];
            $uniqueName = uniqid() . mt_rand();
            $newFileName = $uniqueName . '.' . $fileExt;

            $destination = $uploadDirectory . $newFileName;

            $allowedTypes = ['image/jpeg', 'image/png'];
            $maxFileSize = 5 * 1024 * 1024;

            if (in_array(mime_content_type($tmpName), $allowedTypes) && $fileSize <= $maxFileSize) {

                if (move_uploaded_file($tmpName, $destination)) {
                    $image_paths .= ($abs_path . $newFileName .",");
                } else {
                    $response = ['message' => 'Error: File too large (max size: 5MB)'];
                    echo json_encode($response);
                    exit;
                }
            } else {
                $response = ['message' => "{$fileName} is not a valid file type"];
                echo json_encode($response);
                exit;
            }
        } else {
            $response = ['message' => 'Error: Uploading file'];
            echo json_encode($response);
            exit;
        }
    }

} else {
    $response = ['message' => 'Error: Could not read a file from request'];
    echo json_encode($response);
    exit;
}

// DB connection
$conn = mysqli_connect($servername, $username, $password, $dbname);

if(!$conn) {
    $response = ['message' => 'An Error has occured (26). Please try again later'];
    echo json_encode($response);
    exit;
}

// YOUR ADDED FEATURE: new 'closed' column  
$closed = 0;

// UPDATED SQL: teammates’ columns + your column
$sql = "INSERT INTO posts (
            title, creator, rent, addr, utils, bed, bath, sqFT,
            description, tags, roommates, llRating, comments, image_paths, closed
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);

if ($stmt === false) {
    die("Error preparing statement: " . $conn->error);
}

// UPDATED bind_param — added 'i' for closed at the end
$stmt->bind_param(
    "ssdssiidsssissi",
    $title,
    $sessionID,
    $rent,
    $addr,
    $utils,
    $bed,
    $bath,
    $sqFT,
    $description,
    $tags,
    $roommates,
    $llRating,
    $comments,
    $image_paths,
    $closed
);

// Execute
if ($stmt->execute()) {
    $response = ['message' => 'OK'];
    echo json_encode($response);
    exit;
} else {
    $response = ['message' => $stmt->error];
    echo json_encode($response);
    exit;
}

$stmt->close();
$conn->close();

?>
