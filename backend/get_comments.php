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
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    die("Database Connection Error: " . $e->getMessage());
}

// Set headers for JSON output and CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');

// Get post_id from query
$post_id = filter_var($_GET['post_id'], FILTER_SANITIZE_NUMBER_INT);

// SQL query — teammate code preserved, YOUR username added
$sql = "
    SELECT 
        c.comment_id AS id, 
        c.content AS text, 
        c.parent_id, 
        u.id AS user_id, 
        u.username AS username,     -- ✔ YOUR ADDITION
        u.avatar_path               -- (Teammate had this)
    FROM comments c
    INNER JOIN users u ON c.user_id = u.id 
    WHERE c.post_id = :post_id 
    ORDER BY c.comment_id ASC
";

$stmt = $pdo->prepare($sql);
$stmt->execute([':post_id' => $post_id]);
$all_comments_data = $stmt->fetchAll();

/**
 * Converts a flat list of comments into a nested array structure.
 */
function buildCommentTree(array $elements, $parentId = 0) {
    $branch = [];
    foreach ($elements as $element) {

        // Avatar path logic (teammate code preserved exactly)
        $avatarPath = !empty($element['avatar_path']) 
            ? 'backend/' . $element['avatar_path'] 
            : null;

        // USER OBJECT — teammate had name, YOU added username
        $user = [
            'id'        => $element['user_id'],
            'name'      => $element['username'],   // ✔ you switched to username
            'username'  => $element['username'],   // ✔ your addition
            'avatarPath'=> $avatarPath
        ];

        if ($element['parent_id'] == $parentId) {
            $children = buildCommentTree($elements, $element['id']);
            
            $content = html_entity_decode($element['text']); 

            $comment = [
                'id'      => $element['id'],
                'user'    => $user,
                'text'    => $content,
                'replies' => $children,
            ];
            $branch[] = $comment;
        }
    }

    return $branch;
}

$nested_comments = buildCommentTree($all_comments_data);

// Output the final JSON
echo json_encode($nested_comments);

?>
