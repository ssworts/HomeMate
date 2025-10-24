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
"comments"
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
                http_response_code(400);
                echo json_encode(['error' => 'Invalid Landlord Rating']);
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

//image stuff below
$image_paths = "";

// Only process images if they're included in the request
if (isset($_FILES['images'])) {
    $abs_path = "/CSE442/2025-Fall/cse-442d/uploads/postPhotos/";
    $uploadDirectory = '../uploads/postPhotos/';

    $fileNames = $_FILES['images']['name'];
    $tmpNames = $_FILES['images']['tmp_name'];
    $fileErrors = $_FILES['images']['error'];
    $fileSizes = $_FILES['images']['size'];

    //loop thru all imgs
    for ($i = 0; $i < count($fileNames); $i++) {
        $fileName = $fileNames[$i];
        $tmpName = $tmpNames[$i];
        $fileError = $fileErrors[$i];
        $fileSize = $fileSizes[$i];

        if ($fileError === UPLOAD_ERR_OK) {

            $fileInfo = pathinfo($fileName);
            $fileExt = strtolower($fileInfo['extension']);
            $uniqueName = uniqid() . mt_rand();
            $newFileName = $uniqueName . '.' . $fileExt;
            $destination = $uploadDirectory . $newFileName;

            //basic validation
            $allowedTypes = ['image/jpeg', 'image/png'];
            $maxFileSize = 5 * 1024 * 1024; // 5MB

            if (in_array(mime_content_type($tmpName), $allowedTypes) && $fileSize <= $maxFileSize) {
                if (move_uploaded_file($tmpName, $destination)) {
                    //append img paths
                    $image_paths .= ($abs_path . $newFileName . ",");
                } else {
                    http_response_code(400);
                    echo json_encode(['error' => 'Failed to move uploaded file']);
                    exit;
                }
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Invalid file type or size']);
                exit;
            }
        }
    }

    // Trim trailing comma
    $image_paths = rtrim($image_paths, ',');

    // Add to params for SQL update
    $update_fields[] = "image_paths = :image_paths";
    $params[":image_paths"] = $image_paths;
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