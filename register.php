<?php
//----------------------
//TODO: REMOVE ALL PII FROM THIS FILE BEFORE PUSHING ANYWHERE
//----------------------
$servername = "localhost"; //TODO: figure out if this ever needs to be changed
$username = "";
$password = "";
$db_name = "**REMOVED_DB**";


/*
if ($_SERVER["REQUEST_METHOD"] == "POST")
{
	
}
 */

if($_SERVER["REQUEST_METHOD"] == "GET")
{
	die("You can't GET request this page");
}

$conn = mysqli_connect($servername, $username, $password, $db_name);

if(!$conn)
{
	echo "bad";
	die("Connection Failed");
}


//Read email from form and validate that it's not in already in the database
$email = filter_var($_POST['email'],FILTER_SANITIZE_EMAIL);

$stmt = $conn->prepare("SELECT 1 FROM users WHERE email = ?");
$stmt->bind_param("s",$email);
$stmt->execute();
$stmt->store_result();

if($stmt->num_rows > 0)
{	$stmt->close();
	$conn->close();
	die("<p>email already registered</p>");
}

$stmt->close();





$name = filter_var($_POST['name'],FILTER_SANITIZE_STRING);
$password = filter_var($_POST['password'],FILTER_SANITIZE_STRING); //Need to validate passwords in this file too

//TODO: Make sure that password hashes are under 255 chars OR update len allowed for hashes
//in DB
$p_hash = password_hash($password, PASSWORD_DEFAULT);



$stmt = $conn->prepare("INSERT INTO users (email,name,password_hash) VALUES (?,?,?)");
$stmt->bind_param("sss",$email,$name,$p_hash);

if ($stmt->execute())
{
	echo "<p>This will redirect you to the login screen in the future</p>";
}
else
{
	echo "error";
}

$stmt->close();
mysqli_close($conn);

?>
