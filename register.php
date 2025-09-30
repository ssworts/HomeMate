<?php
//Error CODES:
// 26: could not connect to the db
// 28: failed to add user to db

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

//Login info for db
$servername = "localhost";
$username = "";
$password = "";
$db_name = "**REMOVED_DB**";



// Check if a POST request was made
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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



// Access the form fields directly from the $_POST array
$email = filter_var($_POST['email'], FILTER_VALIDATE_EMAIL);
$name = filter_var($_POST['name'],FILTER_SANITIZE_STRING);
$password = filter_var($_POST['password'],FILTER_SANITIZE_STRING);

//Hash password
$p_hash = password_hash($password, PASSWORD_DEFAULT);


//check if email is already registered
$stmt = $conn->prepare("SELECT 1 FROM users WHERE email = ?");
$stmt->bind_param("s",$email);
$stmt->execute();
$stmt->store_result();

if($stmt->num_rows > 0)
{	$stmt->close();
	$conn->close();
    $response = ['message' => 'email already registered'];
    echo json_encode($response);
	exit;
}

$stmt->close();


//register user into db
$stmt = $conn->prepare("INSERT INTO users (email,name,password_hash) VALUES (?,?,?)");
$stmt->bind_param("sss",$email,$name,$p_hash);

//if user is registered we redirect to login screen
if ($stmt->execute())
{
    
    $stmt->close();
    mysqli_close($conn);
    $response = ['message' => 'OK'];
    echo json_encode($response);
	exit;
	//header("Location: https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/#/login");
}
else
{
	$stmt->close();
	mysqli_close($conn);
	$response = ['message' => 'An Error has occured (28). Please try again later'];
    echo json_encode($response);
	exit;
}

//$stmt->close();
//mysqli_close($conn);



//TODO: Just read from the DB and send the email already registered or an OK
//Then everything should be fine

// For demonstration, let's assume registration is successful
//$response = ['message' => 'email already registered'];
//echo json_encode($response);


?>
