<?php
// post_comment.php

// 1. INCLUDE THE NOTIFICATION SCRIPT
require_once 'add_notification.php'; 

// Set headers for JSON output, CORS, and allowed methods
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); 
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type'); 

// Handle pre-flight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method Not Allowed']);
    exit();
}

// Get JSON data sent from the frontend
$data = json_decode(file_get_contents('php://input'), true);

// 1. Validate Input
$post_id = $data['post_id'] ?? null; 
$commenter_user_id = $data['user_id'] ?? null; // ID of the logged-in user commenting
$content = $data['content'] ?? null; 
$parent_id = $data['parent_id'] ?? 0; 

if (!$post_id || !$commenter_user_id || !$content) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields.']);
    exit();
}

global $conn;

if (isset($conn->connect_error) && $conn->connect_error) {
    exit();
}

try {
    // Sanitize and convert types
    $post_id = (int)$post_id;
    $commenter_user_id = (int)$commenter_user_id;
    $parent_id = (int)$parent_id;

    // Get the name of the user who just commented
    $sql_commenter_name = "SELECT name FROM users WHERE id = ? LIMIT 1";
    $stmt_name = $conn->prepare($sql_commenter_name);
    if ($stmt_name) {
        $stmt_name->bind_param("i", $commenter_user_id);
        $stmt_name->execute();
        $result_name = $stmt_name->get_result();
        $commenter_username = $result_name->fetch_row()[0] ?? "Someone";
        $stmt_name->close();
    } else {
        $commenter_username = "Someone";
    }
    
    // -----------------------------------------------------------------
    // TAGGING LOGIC START: Convert [email] to [USER_ID:ID]
    // -----------------------------------------------------------------
    $email_regex = '/\[([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+)\]/';
    
    if (preg_match_all($email_regex, $content, $matches)) {
        foreach ($matches[1] as $index => $email) {
            $sql_user_lookup = "SELECT id FROM users WHERE email = ? LIMIT 1";
            $stmt_user = $conn->prepare($sql_user_lookup);
            if ($stmt_user) {
                $stmt_user->bind_param("s", $email);
                $stmt_user->execute();
                $result_user = $stmt_user->get_result();
                $user_row = $result_user->fetch_assoc();
                $stmt_user->close();
                
                if ($user_row && isset($user_row['id'])) {
                    $found_user_id = $user_row['id'];
                    $original_tag = $matches[0][$index]; 
                    $replacement_tag = "[USER_ID:{$found_user_id}]";
                    $content = str_replace($original_tag, $replacement_tag, $content);
                }
            }
        }
    }
    
    $content_safe = htmlspecialchars($content, ENT_QUOTES, 'UTF-8'); 
    
    // -----------------------------------------------------------------
    // TAGGING LOGIC END
    // -----------------------------------------------------------------


    // --- 2a. Insert Comment ---
    $sql_comment = "INSERT INTO comments (post_id, user_id, content, parent_id) 
             VALUES (?, ?, ?, ?)";
            
    $stmt_comment = $conn->prepare($sql_comment);
    if ($stmt_comment === false) throw new Exception("Comment prep error: " . $conn->error);

    $stmt_comment->bind_param("iisi", 
        $post_id, 
        $commenter_user_id, 
        $content_safe, 
        $parent_id
    );
    
    if (!$stmt_comment->execute()) throw new Exception("Comment execution error: " . $stmt_comment->error);

    $new_comment_id = $conn->insert_id;
    $stmt_comment->close();
    
    // -----------------------------------------------------------------
    // NOTIFICATION LOGIC START: UPDATED MESSAGE FORMAT
    // -----------------------------------------------------------------
    
    // 🔑 UPDATE: URL-encode the comment content and add it to the base context string
    $encoded_content = urlencode($content_safe);
    $base_context = "| post_id={$post_id} | comment_id={$new_comment_id} | comment_content={$encoded_content}"; 
    
    // --- Notification Target 1: The Post Creator ---
    $sql_owner = "SELECT creator FROM posts WHERE post_id = ?";
    $stmt_owner = $conn->prepare($sql_owner);
    if ($stmt_owner === false) throw new Exception("Owner prep error: " . $conn->error);
    
    $stmt_owner->bind_param("i", $post_id);
    if (!$stmt_owner->execute()) throw new Exception("Owner execution error: " . $stmt_owner->error);
    
    $result_owner = $stmt_owner->get_result();
    $post_creator_id = $result_owner->fetch_row()[0] ?? null; 
    $stmt_owner->close();
    $post_owner_id = (int)$post_creator_id; 

    if ($post_creator_id && $post_owner_id !== $commenter_user_id) {
        // Notification for post creator
        $notification_message = "{$commenter_username}: commented on your post." . $base_context; 
        addNotification($post_owner_id, $notification_message); 
    }


    // --- Notification Target 2: The Parent Commenter (for replies) ---
    if ($parent_id > 0) {
        $sql_parent_user = "SELECT user_id FROM comments WHERE comment_id = ?"; 
        $stmt_parent = $conn->prepare($sql_parent_user);
        if ($stmt_parent === false) throw new Exception("Parent prep error: " . $conn->error);
        
        $stmt_parent->bind_param("i", $parent_id);
        if (!$stmt_parent->execute()) throw new Exception("Parent execution error: " . $stmt_parent->error);
        
        $result_parent = $stmt_parent->get_result();
        $parent_commenter_id = $result_parent->fetch_row()[0] ?? null;
        $stmt_parent->close();

        if ($parent_commenter_id) {
            $parent_owner_id = (int)$parent_commenter_id;
            
            if ($parent_owner_id !== $commenter_user_id && $parent_owner_id !== $post_owner_id) {
                // Notification for parent commenter
                $notification_message = "{$commenter_username}: replied to your comment." . $base_context;
                addNotification($parent_owner_id, $notification_message);
            }
        }
    }
    
    // -----------------------------------------------------------------
    // NOTIFICATION LOGIC END
    // -----------------------------------------------------------------


    // 3. Send Success Response
    http_response_code(201); // Created
    echo json_encode([
        'message' => 'Comment and notifications processed successfully',
        'id' => $new_comment_id
    ]);

} catch (Exception $e) {
    http_response_code(500); // Server Error
    error_log("Script Error: " . $e->getMessage()); 
    echo json_encode(['error' => 'A server error occurred: ' . $e->getMessage()]);
}

if (isset($conn)) {
    $conn->close();
}
?>