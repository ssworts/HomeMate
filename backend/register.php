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

// Support JSON body if sent by frontend
$data = json_decode(file_get_contents("php://input"), true);
if ($data) {
    $_POST = $data;
}

// Access the form fields directly from the $_POST array
$email = filter_var($_POST['email'], FILTER_VALIDATE_EMAIL);
$name  = trim(strip_tags($_POST['name'] ?? ''));  

// ✔ YOUR ADDITION — username support
$usernameInput = trim(strip_tags($_POST['username'] ?? ''));
if (!$usernameInput) {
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


// ----------------------
// CHECK EMAIL UNIQUE
// ----------------------
$stmt = $conn->prepare("SELECT 1 FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    $stmt->close();
    $conn->close();
    echo json_encode(['message' => 'email already registered']);
    exit;
}

$stmt->close();


// ----------------------
// CHECK USERNAME UNIQUE
// ----------------------
$stmt = $conn->prepare("SELECT 1 FROM users WHERE username = ?");
$stmt->bind_param("s", $usernameInput);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    $stmt->close();
    $conn->close();
    echo json_encode(['message' => 'username already taken']);
    exit;
}

$stmt->close();


// ----------------------
// REGISTER USER
// ----------------------
// ✔ YOUR CHANGE — updated INSERT to include username
$stmt = $conn->prepare("INSERT INTO users (email, username, name, password_hash) VALUES (?,?,?,?)");
$stmt->bind_param("ssss", $email, $usernameInput, $name, $p_hash);

if ($stmt->execute()) {
    $stmt->close();
    mysqli_close($conn);
    echo json_encode(['message' => 'OK']);
    exit;
} else {
    $stmt->close();
    mysqli_close($conn);
    echo json_encode(['message' => 'An Error has occured (28). Please try again later']);
    exit;
}

?>
