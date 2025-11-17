<?php
//Error CODES:
// 26: could not connect to the db
// 28: failed to add user to db

// if (isset($_GET['debug'])) {
//     header("Content-Type: application/json");
//     echo json_encode($_POST);
//     exit;
// }

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

//Login info for db
$servername = "localhost";
$username = **REMOVED_USER**;
$password = **REMOVED_PASS**;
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

$data = json_decode(file_get_contents("php://input"), true);
if ($data) {
    $_POST = $data;
}

// Access the form fields directly from the $_POST array
$email = filter_var($_POST['email'], FILTER_VALIDATE_EMAIL);
$name  = trim(strip_tags($_POST['name'] ?? ''));  // Fixed line
$username = trim(strip_tags($_POST['username'] ?? ''));
if (!$username) {
    echo json_encode(['message' => 'Invalid username']);
    exit;
}

$pwRaw = (string)($_POST['password'] ?? '');

// Strong password policy (enforce on server too)
if (!$email) {
    echo json_encode(['message' => 'Invalid email']);
    exit;
}
if (!preg_match('/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/', $pwRaw)) {
    echo json_encode(['message' => 'Password does not meet complexity requirements']);
    exit;
}

$p_hash = password_hash($pwRaw, PASSWORD_DEFAULT);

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

// Check username uniqueness
$stmt = $conn->prepare("SELECT 1 FROM users WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    $stmt->close();
    $conn->close();
    echo json_encode(['message' => 'username already taken']);
    exit;
}

$stmt->close();


//register user into db
$stmt = $conn->prepare("INSERT INTO users (email, username, name, password_hash) VALUES (?,?,?,?)");
$stmt->bind_param("ssss", $email, $username, $name, $p_hash);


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