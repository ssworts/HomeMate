<?php
//logging into the database
$host = "localhost";
$db   = "**REMOVED_DB**";
$user = **REMOVED_USER**;
$pass = **REMOVED_PASS**;

try {
    $dsn = "mysql:host=$host;dbname=$db;charset=utf8mb4";
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, // throw errors
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, // nice array format
    ]);
    // If we get here, connection succeeded
} catch (PDOException $e) {
    // If something fails (like wrong password/db doesn’t exist)
    die("DB connection failed: " . $e->getMessage());
}

// Check if a POST request was made
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); // Method Not Allowed
    echo json_encode(['message' => 'Invalid Request Method']);
    exit;
}


if(!$pdo)
{
	$response = ['message' => 'An Error has occured (26). Please try again later'];
	echo json_encode($response);
	exit;
}


// Access and store the form fields directly from the $_POST array
if($_POST['email'] != null){
    $email = filter_var($_POST['email'], FILTER_VALIDATE_EMAIL);
    }
$password = password_hash(filter_var($_POST['password'],FILTER_SANITIZE_STRING));
$auth_token = $_COOKIE['auth_token']

// Send an error message if the email is invalid
if ($email === false) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid email address"
    ]);
    exit; // stop script here
}

// Pulls from db
$stmt = $pdo->prepare("SELECT password_hash FROM users WHERE auth_token_hash = ?");
$stmt->execute([$password_hash(auth_token)]);
$user = $stmt->fetch();

// Checks if user is in db
if (!$user) {
    echo json_encode([
        "success" => false,
        "message" => "auth_token not found"
    ]);
    exit;
}


// ACTUAL FUNCTIONALITY
if($email != null){
    // update the user's email safely
    $stmt = $pdo->prepare("UPDATE users SET email = ? WHERE auth_token = ?");
    $stmt->execute([$email, $auth_token]);
}

if($password != null){
    // update the user's email safely
    $stmt = $pdo->prepare("UPDATE users SET password = ? WHERE auth_token = ?");
    $stmt->execute([$password, $auth_token]);
}

echo json_encode(["success" => true]);
?>