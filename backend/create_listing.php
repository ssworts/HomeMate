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
    http_response_code(405); // Method Not Allowed
    echo json_encode(['message' => 'Method Not Allowed']);
    exit;
}





//TODO: Anything with commas can prob just stay that
//way and get uploaded to the db
//only really have to deal with parsing when reading from db

//TODO: Need to validate these but we can just read them for now
if(empty($_POST['title']))
    {
        $entry_valid = false;
    }

else if(empty($_POST['rent']))
    {
        $entry_valid = false;
    }

else if(empty($_POST['address']))
    {
        $entry_valid = false;
    }

    /*
else if(empty($_POST['utilities']))
    {
        $entry_valid = false;
    }
        */

else if(empty($_POST['bedrooms']))
    {
        $entry_valid = false;
    }

else if(empty($_POST['bathrooms']))
    {
        $entry_valid = false;
    }

else if(empty($_POST['square_foot']))
    {
        $entry_valid = false;
    }

else if(empty($_POST['description']))
    {
        $entry_valid = false;
    }


/*
else if(empty($_POST['tags']))
    {
        $entry_valid = false;
    }
*/

/*
else if(empty($_POST['roommates']))
    {
        $entry_valid = false;
    }
*/

/*
else if(empty($_POST['landlord_rating']))
    {
        $entry_valid = false;
    }
        */

    /*
else if(empty($_POST['comments']))
    {
        $entry_valid = false;
    }
        */


if(!$entry_valid)
    {
          $response = ['message' => 'Invalid Form Data'];
	echo json_encode($response);
	exit;
    }


$title = filter_var($_POST['title'],FILTER_SANITIZE_STRING);
$rent = filter_var($_POST['rent'],FILTER_SANITIZE_NUMBER_FLOAT, FILTER_FLAG_ALLOW_FRACTION);
if($rent < 0.0)
    {
          $response = ['message' => 'Invalid rent value'];
	echo json_encode($response);
	exit;
    }

$addr = filter_var($_POST['address'],FILTER_SANITIZE_STRING);

$utils_array = $_POST['utilities'] ?? [];
$utils = implode(",",$utils_array);
//$utils = filter_var($_POST['utilities'],FILTER_SANITIZE_STRING);


$bed = filter_var($_POST['bedrooms'],FILTER_SANITIZE_NUMBER_INT);
if($bed < 0)
    {
          $response = ['message' => 'Invalid bedroom value'];
	echo json_encode($response);
	exit;
    }

$bath = filter_var($_POST['bathrooms'],FILTER_SANITIZE_NUMBER_INT);
if($bath < 0)
    {
          $response = ['message' => 'Invalid bathroom value'];
	echo json_encode($response);
	exit;
    }
$sqFT = filter_var($_POST['square_foot'],FILTER_SANITIZE_NUMBER_FLOAT, FILTER_FLAG_ALLOW_FRACTION);
if($sqFT < 0.0)
    {
          $response = ['message' => 'Invalid square footage'];
	echo json_encode($response);
	exit;
    }
$description = filter_var($_POST['description'],FILTER_SANITIZE_STRING);

$tags_array = $_POST['tags'] ?? [];
$tags = implode(",",$tags_array);
//$tags = filter_var($_POST['tags'],FILTER_SANITIZE_STRING);

$roommates_array = $_POST['roommates'] ?? [];
$roommates = implode(",",$roommates_array);
//$roommates = filter_var($_POST['roommates'],FILTER_SANITIZE_STRING); //split roommates by commas probably


$llRating = filter_var($_POST['landlord_rating'],FILTER_SANITIZE_NUMBER_INT);
if($llRating < 0 || $llRating > 5)
    {
         $response = ['message' => 'Invalid Land Lord Rating'];
	echo json_encode($response);
	exit;
    }

$comments = filter_var($_POST['comments'],FILTER_SANITIZE_STRING);



//TODO:----------------DO checking here for tags,util

//TODO:--------------------Addd error messages for when
// things cannot be added or connected


$image_paths = "";



//Does not need to be sanatized as it's read directly from the server

if(empty($_SESSION['user_id']))
    {
          $response = ['message' => 'Invalid Session ID, Please Log In Again'];
	echo json_encode($response);
	exit;
    }

$sessionID = $_SESSION['user_id']; //this will store the user that created the post 

//--------------TODO: make sure this is not NULL _-------------------------
if($sessionID === "")
    {
         $response = ['message' => 'Invalid Session ID, Please Log In Again'];
	echo json_encode($response);
	exit;
    } 


//Use this to loop through and read all images uplooded to the server
//Then we just save them to some directory and write their paths to the posts table
if($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_FILES['images']))
    {

        //This is the absolute path of all uploads (technically this path
        // starts with /data/web BUT this is path that is read
        // by a web browser)
        $abs_path = "/CSE442/2025-Fall/cse-442d/uploads/postPhotos/";


        //TODO: THIS NEEDS TO BE CHANGED BECAUSE  IT IS RELATAVITG TO /aaron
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

            // Basic validation (e.g., file type, size)
            $allowedTypes = ['image/jpeg', 'image/png'];
            $maxFileSize = 5 * 1024 * 1024; // 5MB //TODO: Handle this image size with an err message

            if (in_array(mime_content_type($tmpName), $allowedTypes) && $fileSize <= $maxFileSize) {
                if (move_uploaded_file($tmpName, $destination)) {

                    //append image paths
                    $image_paths .= ($abs_path . $newFileName .",");

                    //echo "File '{$newFileName}' uploaded successfully.<br>";
                } else {
                    //echo "Failed to move uploaded file '{$fileName}'.<br>";
                     $response = ['message' => 'Error: File too large (max size: 5MB)'];
	                echo json_encode($response);
	                exit;
                }
            } else {
                //echo "File '{$fileName}' is not a valid image type or exceeds the size limit.<br>";
                 $response = ['message' => "{$fileName} is not a valid file type"];
	            echo json_encode($response);
	            exit;
            }
        } else {
            //echo "Error uploading file '{$fileName}': " . $fileError . "<br>";
             $response = ['message' => 'Error: Uploading file'];
	        echo json_encode($response);
	        exit;
        }
    }



} 
else {
    //echo "No images submitted or invalid request method.";
    $response = ['message' => 'Error: Could not read a file from request'];
	echo json_encode($response);
	exit;
}



//Create DB connection
$conn = mysqli_connect($servername, $username, $password, $dbname);

if(!$conn)
{
	$response = ['message' => 'An Error has occured (26). Please try again later'];
	echo json_encode($response);
	exit;
}


// Variable for 'closed' column, set to 0 (false) by default for new listings
$closed = 0; 

// SQL updated to include 'closed' column and its placeholder
$sql = "INSERT INTO posts (
            title, creator, rent, addr, utils, bed, bath, sqFT,
            description, tags, roommates, llRating, comments, image_paths, closed
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"; // Added '?' for 'closed'

$stmt = $conn->prepare($sql);

if ($stmt === false) {
    die("Error preparing statement: " . $conn->error);
}

// Bind all the variables, including the new 'closed' (i for integer)
$stmt->bind_param(
    "ssdssiidsssissi", // Added 'i' for $closed
    $title,        // (s)
    $sessionID,      // (s)
    $rent,         // (d)
    $addr,         // (s)
    $utils,        // (s)
    $bed,          // (i)
    $bath,         // (i)
    $sqFT,         // (d)
    $description,  // (s)
    $tags,         // (s)
    $roommates,    // (s)
    $llRating,     // (i)
    $comments,     // (s)
    $image_paths,  // (s)
    $closed        // (i) - New parameter for 'closed'
);



//TODO:-------------------SEND OK JSON MESSAGE---------------
// DON'T FORGET HEADERS FOR THIS FILE FOR JSON
// 5. Execute and report status (Unchanged)
if ($stmt->execute()) {
    //echo "New post with only a title was created successfully! ✅";
    $response = ['message' => 'OK'];
	echo json_encode($response);
	exit;

} else {

    $response = ['message' => $stmt->error];
	echo json_encode($response);
	exit;
    //echo "Error: " . $stmt->error;
}

// 6. Close everything (Unchanged)
$stmt->close();
$conn->close();



/* This is a sample curl request for getting all of the field besides 
images from the form
curl -X POST -d "title=Cozy Downtown Apartment&rent=1200&address=123 Main St, Anytown, USA&utilities=Electric,Gas,Water&bedrooms=2&bathrooms=1&size_of_house=950&description=A beautiful apartment in the heart of the city. Great location and recently renovated.&tags=downtown,pets-allowed,updated-kitchen&roommates=John Doe,Jane Smith&land_lord_rating=5&comments=The landlord is very responsive and helpful." -k https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/aaron/create_listing.php
*/


//TODO: need to make sure post id is unique and working now

//TODO: use headers from register backend
// and set json error messages to return when
// if post is not created propely


//BIG TODOS FOR TOMORROW:::::
//MAKE SURE session id can be read properly --DONEISH
// MAKE SURE images are read and stored properly
//THROW TOGETHER BASIC HTML PAGE FOR TESTING
//  that will let a user upload all data
//  and a few images



//TODO:
/*
    check if session id is NULL
    send all data to db
    rename images with some unique id function (built in I think)
    make sure new paths are in db split by commas

*/

?>