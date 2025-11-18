<?php
//Use this to be able to read session variables, cookies etc)
session_start();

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

//now authenticate user - can only edit OWN posts
//make sure logged in
if(empty($_SESSION['user_id'])) {
    $response = ['error' => 'Invalid Session ID, Please Log In Again'];
	echo json_encode($response);
	exit;
}
//capture session id (current user)
$userId = $_SESSION['user_id'];
$stmt = $pdo->prepare("SELECT creator FROM posts WHERE post_id = ?");
$stmt->execute([$post_id]);
$post = $stmt->fetch(PDO::FETCH_ASSOC); //it's still an assoc array not scalar

if (!$post) {
    $response = ['error' => 'Listing does not exist'];
    echo json_encode($response);
    exit;
}

//compare creator agnst logged in user
if ($post["creator"] != $userId) {
    $response = ['error' => 'Unauthorized: you do not own this listing'];
    echo json_encode($response);
    exit;
}

//rules assoc array since using a loop (validation)
$rules = [
    'title' => [
        'required' => true,
        'sanitize' => 'string',
    ],
    'rent' => [
        'required' => true,
        'validate' => 'float',
        'min' => 1,
    ],
    'addr' => [
        'required' => true,
        'sanitize' => 'string',
        'min' => 1,
    ],
    'utils' => [
        'validate' => 'arr',
    ],
    'bed' => [
        'required' => true,
        'validate' => 'int',
        'min' => 1,
    ],
    'bath' => [
        'required' => true,
        'validate' => 'int',
        'min' => 1,
    ],
    'sqFT' => [
        'required' => true,
        'validate' => 'float',
        'min' => 1,
    ],
    'description' => [
        'required' => true,
        'sanitize' => 'string',
        'min' => 1,
    ],
    'tags' => [
        'validate' => 'arr',
    ],
    'roommates' => [
        'validate' => 'arr',
    ],
    'llRating' => [
        'validate' => 'int',
        'min' => 0,
        'max' => 5,
    ],
    'comments' => [
        'sanitize' => 'string',
        'min' => 1,
    ],
];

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
"delete_images"
];

// build field list for query dynamically
$update_fields = [];
$params = [];

// loop thru allowed fields and if any are in the post req and not empty, process them
foreach ($allowed_fields as $field) {
    if ($field === "delete_images") {
        continue; //skip this bc handled in different query
    }
    if (isset($_POST[$field]) && $_POST[$field] !== "") {
        //callback to rules validation assoc array above
        if (isset($rules[$field])) {
            $rule = $rules[$field];
            $value = $_POST[$field];

            // required
            if (!empty($rule['required']) && trim($value) === '') {
                http_response_code(400);
                echo json_encode(['error' => "$field is required"]);
                exit;
            }

            // validate integer
            if (isset($rule['validate']) && $rule['validate'] === 'int') {
                $value = filter_var($value, FILTER_VALIDATE_INT);
                if ($value === false) {
                    http_response_code(400);
                    echo json_encode(['error' => "$field must be an integer"]);
                    exit;
                }
            }

            // validate float
            if (isset($rule['validate']) && $rule['validate'] === 'float') {
                $value = filter_var($value, FILTER_VALIDATE_FLOAT);
                if ($value === false) {
                    http_response_code(400);
                    echo json_encode(['error' => "$field must be a float"]);
                    exit;
                }
            }

            // min/max
            if (isset($rule['min']) && $value < $rule['min']) {
                http_response_code(400);
                echo json_encode(['error' => "$field cannot be less than {$rule['min']}"]);
                exit;
            }

            if (isset($rule['max']) && $value > $rule['max']) {
                http_response_code(400);
                echo json_encode(['error' => "$field cannot be greater than {$rule['max']}"]);
                exit;
            }

            // sanitize
            if (isset($rule['sanitize']) && $rule['sanitize'] === 'string') {
                $value = strip_tags(trim($value));
            }

            //handling arrays (roommates, tags, utils)
            if (isset($rule['validate']) && $rule['validate'] === 'arr') {
                $value = implode(",",$_POST[$field]);
            }
        }

        //using named placeholders in SQL with :field
        $update_fields[] = "$field = :$field";

        //add value to params arr for query
        $params[":$field"] = $value;
    }
}

//image stuff below
//first, deleting images
$delete_images = [];
if (!empty($_POST["delete_images"])) {
    $delete_images = $_POST["delete_images"];
    if (!is_array($delete_images)) {
        $delete_images = explode(',', $delete_images);
    }
}
//get existing imgs in db with query
$stmt = $pdo->prepare("SELECT image_paths FROM posts WHERE post_id = :post_id");
$stmt->execute([":post_id" => $post_id]);
$current = $stmt->fetchColumn();
$current_images = [];
if (!empty($current)) {
    $current_images = array_filter(array_map('trim', explode(',', $current)));
}

//actually delete them
foreach ($delete_images as $del) {
    $del = trim($del);
    if (($key = array_search($del, $current_images)) !== false) {
        unset($current_images[$key]);
        // remove the actual file on disk (point to disk not irl, so replace w ../)
        $file_path = str_replace('/CSE442/2025-Fall/cse-442d/', '../', $del);
        if (file_exists($file_path)) {
            unlink($file_path);
        }
    }
}

//now process appending imgs
$new_image_paths = "";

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
                    $new_image_paths .= ($abs_path . $newFileName . ",");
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
    $new_image_paths = rtrim($new_image_paths, ',');

    //combine new with current imgs
    if (!empty($new_image_paths)) {
        $new_images = explode(',', $new_image_paths);
        $current_images = array_merge($current_images, $new_images);
    }

    // add to params for SQL update
    $final_paths = implode(',', $current_images);
    $update_fields[] = "image_paths = :image_paths";
    $params[":image_paths"] = $final_paths;
}

// if images were deleted but no new ones uploaded, still update image_paths
if (!empty($delete_images) && empty($_FILES['images'])) {
    $final_paths = implode(',', $current_images);
    $update_fields[] = "image_paths = :image_paths";
    $params[":image_paths"] = $final_paths;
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