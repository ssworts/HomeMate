<?php
require_once __DIR__ . '/_bootstrap.php';

$conversationId = isset($_GET['conversation_id']) ? (int)$_GET['conversation_id'] : 0;
if ($conversationId <= 0) fail(400, "conversation_id required");

// Verify membership
$st = $pdo->prepare("SELECT user_low_id, user_high_id FROM conversations WHERE id = ? LIMIT 1");
$st->execute([$conversationId]);
$c = $st->fetch();
if (!$c) fail(404, "Conversation not found");
if ($userId !== (int)$c['user_low_id'] && $userId !== (int)$c['user_high_id']) {
    fail(403, "Not authorized");
}

// Figure out the other user
$otherId = ($userId === (int)$c['user_low_id']) ? (int)$c['user_high_id'] : (int)$c['user_low_id'];

// ✔ YOUR CHANGE: select username instead of name
$u = $pdo->prepare("SELECT id, username, avatar_path FROM users WHERE id = ? LIMIT 1");
$u->execute([$otherId]);
$otherUser = $u->fetch();

// Support strict id-based paging to avoid duplicates
$sinceId = isset($_GET['since_id']) ? (int)$_GET['since_id'] : 0;

if ($sinceId > 0) {
    $q = $pdo->prepare("
        SELECT id, sender_id, body, created_at
        FROM messages
        WHERE conversation_id = ? AND id > ?
        ORDER BY id ASC
        LIMIT 500
    ");
    $q->execute([$conversationId, $sinceId]);
} else {
    $q = $pdo->prepare("
        SELECT id, sender_id, body, created_at
        FROM messages
        WHERE conversation_id = ?
        ORDER BY id ASC
        LIMIT 1000
    ");
    $q->execute([$conversationId]);
}

$msgs = [];
foreach ($q->fetchAll() as $m) {
    $msgs[] = [
        "id"         => (int)$m['id'],
        "body"       => $m['body'],
        "created_at" => $m['created_at'],
        "is_me"      => ((int)$m['sender_id'] === $userId)
    ];
}

echo json_encode([
    "success"    => true,

    // ✔ YOUR CHANGE: include username instead of name
    "other_user" => [
        "id"          => (int)$otherUser['id'],
        "username"    => $otherUser['username'],
        "avatar_path" => $otherUser['avatar_path']
    ],

    "messages"   => $msgs
]);
