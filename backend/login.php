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
    echo "Connected to DB!";
} catch (PDOException $e) {
    // If something fails (like wrong password/db doesn’t exist)
    die("DB connection failed: " . $e->getMessage());
}

$json = file_get_contents('php://input');
$data = json_decode($json);
echo $data->email;
echo "\n";
echo $data->password;
?>