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
$stmt = $pdo->prepare("SELECT password_hash FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch();
//checking if user exists in db
if (!$user) {
    echo json_encode([
        "success" => false,
        "message" => "Email not found"
    ]);
    exit;
}
//checking if hashed pw matches
if (!password_verify($password, $user['password_hash'])) {
    echo json_encode([
        "success" => false,
        "message" => "Incorrect Password"
    ]);
    exit;
}

//if we got to here, success
// generate secure token
$token = bin2hex(random_bytes(32));
$expiry = date("Y-m-d H:i:s", strtotime("+1 hour"));
// hash before storing
$token_hash = password_hash($token, PASSWORD_DEFAULT);

$stmt = $pdo->prepare("UPDATE users SET auth_token_hash = ?, token_expires = ? WHERE email = ?");
$stmt->execute([$token_hash, $expiry, $email]);

// send the raw token to the frontend (so they can include it in requests)
setcookie(
    "auth_token",
    $token,
    [
        "expires" => time() + 60 * 60 * 24 * 7, // 7 days
        "path" => "/",
        "secure" => true, // only over HTTPS
        "httponly" => true, // JS cannot access it
        "samesite" => "Strict" // or "Lax" depending on your app
    ]
);

echo json_encode(["success" => true]);
?>