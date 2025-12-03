<?php
//require_once 'db_config.php';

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

// Set headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');

// Get post_id from query
$post_id = filter_var($_GET['post_id'], FILTER_SANITIZE_NUMBER_INT);

// 1. Fetch all comments
$sql = "
    SELECT 
        c.comment_id AS id, 
        c.content AS text, 
        c.parent_id, 
        u.id AS user_id, 
        u.username AS username, 
        u.avatar_path
    FROM comments c
    INNER JOIN users u ON c.user_id = u.id 
    WHERE c.post_id = :post_id 
    ORDER BY c.comment_id ASC
";

$stmt = $pdo->prepare($sql);
$stmt->execute([':post_id' => $post_id]);
$all_comments_data = $stmt->fetchAll();

// 2. Scan comments to find tagged User IDs (e.g., [USER_ID:12])
$mentioned_ids = [];
$pattern = '/\[USER_ID:(\d+)\]/';

foreach ($all_comments_data as $comment) {
    if (preg_match_all($pattern, $comment['text'], $matches)) {
        foreach ($matches[1] as $uid) {
            $mentioned_ids[] = (int)$uid;
        }
    }
}

// 3. Build the User Map (ID -> Username) for tagged users
$userMap = [];
if (!empty($mentioned_ids)) {
    $mentioned_ids = array_unique($mentioned_ids);
    // Create string of placeholders (?,?,?)
    $placeholders = implode(',', array_fill(0, count($mentioned_ids), '?'));
    
    $userSql = "SELECT id, username FROM users WHERE id IN ($placeholders)";
    $userStmt = $pdo->prepare($userSql);
    $userStmt->execute(array_values($mentioned_ids));
    
    $rows = $userStmt->fetchAll();
    foreach($rows as $row) {
        $userMap[$row['id']] = $row['username'];
    }
}

// 4. Build Tree Function
function buildCommentTree(array $elements, $parentId = 0) {
    $branch = [];
    foreach ($elements as $element) {
        $avatarPath = !empty($element['avatar_path']) 
            ? 'backend/' . $element['avatar_path'] 
            : null;

        $user = [
            'id'        => $element['user_id'],
            'name'      => $element['username'],
            'username'  => $element['username'],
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

// 5. Output JSON: Return both the comments tree AND the map of tagged usernames
echo json_encode([
    'comments' => $nested_comments,
    'userMap'  => $userMap
]);
?>