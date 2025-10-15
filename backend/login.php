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

session_set_cookie_params([
    'lifetime' => 0,           // session ends when browser closes
    'path'     => '/',
    'domain'   => '',          // current domain
    'secure'   => true,        // only send over HTTPS
    'httponly' => true,        // JS cannot access the cookie
    'samesite' => 'Lax'        // or 'Strict' if you don’t need cross-site
]);

session_start();

$json = file_get_contents('php://input');
$data = json_decode($json, true); //as strings
$email =  $data["email"] ?? "";
$password = $data["password"] ?? "";

//validate email input
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid email format"
    ]);
    exit; // stop script here
}

//checks for missing input
if (!isset($password) || trim($password) === "") {
    // password is missing
    echo json_encode([
        "success" => false,
        "message" => "Password is required"
    ]);
    exit;
}
if (!isset($email) || trim($email) === "") {
    // email is missing
    echo json_encode([
        "success" => false,
        "message" => "Email is required"
    ]);
    exit;
}

//query the db safely using prepared statement
$stmt = $pdo->prepare("SELECT id, email, password_hash FROM users WHERE email = ?");
$stmt->execute([$email]);
$userRow = $stmt->fetch();

//checking if user exists in db
if (!$userRow) {
    echo json_encode([
        "success" => false,
        "message" => "Email not found"
    ]);
    exit;
}
//checking if hashed pw matches
if (!password_verify($password, $userRow['password_hash'])) {
    echo json_encode([
        "success" => false,
        "message" => "Incorrect Password"
    ]);
    exit;
}

// store user info in the session
$_SESSION['user_id'] = (int)$userRow['id'];

//if we got to here, success
echo json_encode(["success" => true]);
?>