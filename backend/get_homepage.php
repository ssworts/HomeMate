<?php

/* Need to read a few listing from the database and return them as a json object. Big thing to remember is that the front end will need to request
the data with some kind of arguments for which pages it already has

Will most likely be a GET with lastPost which is the lastPost number pulled from the DB


If we don't have enough time I can just send the whole posts table whenever a user asks for posts
*/



header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

//Login info for db
$servername = "localhost";
$username = **REMOVED_USER**;
$password = **REMOVED_PASS**;
$db_name = "**REMOVED_DB**";



// Can only get request this page
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405); // Method Not Allowed
    echo json_encode(['message' => 'Method Not Allowed']);
    exit;
}

//Create DB connection
$conn = mysqli_connect($servername, $username, $password, $db_name);

if(!$conn)
{
	$response = ['message' => 'An Error has occured (26). Please try again later'];
	echo json_encode($response);
	exit;
}


//Read all posts from the table
$sql = "SELECT * FROM posts";
$result = $conn->query($sql);

$posts = [];


//If there's at least 1 row in the DB
if($result->num_rows > 0)
    {	
       // $response ="";
       
        while($row = $result->fetch_assoc()) {
            //echo "id: " . $row["post_id"]. " - creator: " . $row["creator"]. " rent:" . $row["rent"]. "<br>";

            //TODO: DO this again with utils, tags, and roomates
            $image_str = $row['image_paths'];

            $images_arr = !empty($image_str) ? explode(',',$image_str) : [];

            $row['image_paths'] = $images_arr;


            //make utils array
             $utils_str = $row['utils'];

            $utils_arr = !empty($utils_str) ? explode(',',$utils_str) : [];

            $row['utils'] = $utils_arr;


             //make tags array
             $tags_str = $row['tags'];

            $tags_arr = !empty($tags_str) ? explode(',',$tags_str) : [];

            $row['tags'] = $tags_arr;

            //make roommates array
             $room_str = $row['roommates'];

            $room_arr = !empty($room_str) ? explode(',',$room_str) : [];

            $row['roommates'] = $room_arr;

            //TODO: add these rows to a JSON object
            $posts[] = $row;
	            
        }

        echo json_encode($posts,JSON_PRETTY_PRINT);
        $conn->close();
        exit;

    }

//no posts in the db
else
    {
        $stmt->close();
	$conn->close();
    $response = ['message' => 'email already registered'];
    echo json_encode($response);
	exit;
    }
    

//$stmt->close();

$conn->close();

//Create JSON object from DB entires





?>