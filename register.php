<?php
//----------------------
//This file will not function unless $username & $password are filled out
// They are left blank here on purpose
//----------------------
$servername = "localhost";
$username = "";
$password = "";
$db_name = "**REMOVED_DB**";


if($_SERVER["REQUEST_METHOD"] == "GET")
{
	die("You can't GET request this page");
}

$conn = mysqli_connect($servername, $username, $password, $db_name);

if(!$conn)
{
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
	die("<p>Error: that email is already registered, click <a href=\"https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/#/register\">here</a> to go back to the register page</p>");
	//Simple page to return user to register screen
}

$stmt->close();





$name = filter_var($_POST['name'],FILTER_SANITIZE_STRING);
$password = filter_var($_POST['password'],FILTER_SANITIZE_STRING);

$p_hash = password_hash($password, PASSWORD_DEFAULT);



$stmt = $conn->prepare("INSERT INTO users (email,name,password_hash) VALUES (?,?,?)");
$stmt->bind_param("sss",$email,$name,$p_hash);

if ($stmt->execute())
{
	//Redirect user to login page after account creation
	echo "<meta http-equiv=\"refresh\" content=\"0; url=https://aptitude.cse.buffalo.edu/CSE442/2025-Fall/cse-442d/HomeMate/#/login\">";
}
else
{
	echo "error";
}

$stmt->close();
mysqli_close($conn);

?>
