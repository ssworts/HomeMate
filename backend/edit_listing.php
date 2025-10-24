<?php
// --- Database credentials ---
$host = "localhost";
$db   = "**REMOVED_DB**";
$user = **REMOVED_USER**;
$pass = **REMOVED_PASS**;

//logging into db
try {
    $dsn = "mysql:host=$host;dbname=$db;charset=utf8mb4";
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "DB connection failed"]);
    exit;
}

// require POST request
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); // Method Not Allowed
    echo json_encode(['message' => 'Method Not Allowed']);
    exit;
}

// --- Extract post ID ---
if (empty($_POST["post_id"])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing post_id']);
    exit;
}
$post_id = $_POST["post_id"];

//copied from users table in db - this is the fields whitelist
$allowed_fields = [
"title",	
"rent",	
"addr",	
"utils",	
"bed",
"bath",
"sqFT",
"description",	
"tags",
"roommates",	
"llRating",	
"comments",	
"image_paths" //
];

// build field list for query dynamically
$update_fields = [];
$params = [];

// loop thru allowed fields and if any are in the post req and not empty, process them
foreach ($allowed_fields as $field) {
    if (isset($_POST[$field]) && $_POST[$field] !== "") {
        //using named placeholders in SQL with :field
        $update_fields[] = "$field = :$field";

        if (($field === "utils" || $field === "tags") || $field === "roommates") {
            $params[":$field"] = implode(",",$_POST[$field]);
        } else if ($field === "llRating") {
            if($_POST[$field] < 0 || $_POST[$field] > 5) {
                echo json_encode(['message' => 'Invalid Landlord Rating']);
                exit;
            } 
            $params[":$field"] = $_POST[$field];
        } else {
            // text/number input
            //assoc array that holds definitions for the :fields
            $params[":$field"] = $_POST[$field];
        }  
    }
}

// validating - if the message is empty or does not contain any info matching our db columns
if (empty($update_fields)) {
    http_response_code(400);
    echo json_encode(['error' => 'No valid fields provided for update']);
    exit;
}

//add post id for query
$params[":post_id"] = $post_id;

// --- Build and run the query ---
$sql = "UPDATE posts SET " . implode(", ", $update_fields) . " WHERE post_id = :post_id";

try {
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    echo json_encode(['success' => true, 
    'updated_fields' => array_keys(array_diff_key($params, [":post_id" => true]))]); //remove post_id from printout
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database update failed', 'details' => $e->getMessage()]);
}
?>