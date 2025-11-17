<?php
//require_once 'db_config.php';

//session_start(); //not sure if this is required

// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', '**REMOVED_USER**'); 
define('DB_PASS', '**REMOVED_PASS**'); 
define('DB_NAME', '**REMOVED_DB**');

// Establish PDO connection
try {
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4", DB_USER, DB_PASS);
    // Set PDO error mode to exception
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    // Set default fetch mode to associative array
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    // Kill the script and show error if connection fails
    die("Database Connection Error: " . $e->getMessage());
}

// Set headers for JSON output and CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Be more restrictive in production
header('Access-Control-Allow-Methods: GET');

// Assuming you want comments for a specific post, say post_id = 99
//$post_id = 99; // You should get this from the URL query parameter (e.g., $_GET['post_id'])

//Get the post id
$post_id = filter_var($_GET['post_id'],FILTER_SANITIZE_NUMBER_INT);


// SQL from get_comments.php (Confirmed to work with your users table)

$sql = "
    SELECT 
        c.comment_id AS id, 
        c.content AS text, 
        c.parent_id, 
        u.id AS user_id, 
        u.username AS username, 
        u.avatar_path                 -- ⬅️ New column added here
    FROM comments c
    INNER JOIN users u ON c.user_id = u.id 
    WHERE c.post_id = :post_id 
    ORDER BY c.comment_id ASC
";
// ...
$stmt = $pdo->prepare($sql);
$stmt->execute([':post_id' => $post_id]);
$all_comments_data = $stmt->fetchAll();

// ... (Continue to the next section for building the tree)

// ... (Continued from above)

/**
 * Converts a flat list of comments into a nested array structure.
 */
function buildCommentTree(array $elements, $parentId = 0) {
    $branch = [];
    foreach ($elements as $element) {
        // ⬅️ Update the user object to include avatarPath

        $avatarPath = !empty($element['avatar_path']) 
            ? 'backend/' . $element['avatar_path'] 
            : null;
        
        $user = [
            'id' => $element['user_id'], 
            'name' => $element['username'],
            'username' => $element['username'],
            'avatarPath' => $avatarPath // Use the modified path
        ];

        if ($element['parent_id'] == $parentId) {
            $children = buildCommentTree($elements, $element['id']);
            
            // Reformat the content from the database (e.g., unescape HTML entities)
            $content = html_entity_decode($element['text']); 

            $comment = [
                'id' => $element['id'],
                'user' => $user,
                'text' => $content,
                'replies' => $children,
            ];
            $branch[] = $comment;
        }
    }

    return $branch;
}

$nested_comments = buildCommentTree($all_comments_data);

// Output the final JSON structure
echo json_encode($nested_comments);

?>