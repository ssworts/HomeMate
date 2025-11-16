<?php
require_once __DIR__ . '/_bootstrap.php';

$input = json_decode(file_get_contents('php://input'), true) ?? [];

$conversationId = isset($input['conversation_id']) ? (int)$input['conversation_id'] : 0;
$otherId        = isset($input['other_user_id']) ? (int)$input['other_user_id'] : 0;
$body           = isset($input['body']) ? trim((string)$input['body']) : '';

if ($body === '') {
    fail(400, "body required");
}

// Need at least a conversation_id OR an other_user_id
if ($conversationId <= 0 && $otherId <= 0) {
    fail(400, "conversation_id or other_user_id required");
}


// ✅ new size check
if (mb_strlen($body) > 200) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "error"   => "Message too long (max 200 characters)."
    ]);
    exit;
}


// if ($conversationId <= 0 || $body === '') fail(400, "conversation_id and body required");

// If we don't have a conversation yet but we know who we're messaging,
// create / find the conversation here.
if ($conversationId <= 0) {
    if ($otherId <= 0 || $otherId === $userId) {
        fail(400, "Invalid other_user_id");
    }

    // Make sure other user exists
    $st = $pdo->prepare("SELECT id FROM users WHERE id = ?");
    $st->execute([$otherId]);
    if (!$st->fetch()) fail(404, "User not found");

    // Canonical pair (same as ensure_conversation.php)
    $low  = min($userId, $otherId);
    $high = max($userId, $otherId);

    // Try to find existing conversation
    $st = $pdo->prepare("SELECT id FROM conversations WHERE user_low_id = ? AND user_high_id = ? LIMIT 1");
    $st->execute([$low, $high]);
    $existing = $st->fetch();

    if ($existing) {
        $conversationId = (int)$existing['id'];
    } else {
        // Create new conversation ONLY now that we have a real message
        $st = $pdo->prepare("INSERT INTO conversations (user_low_id, user_high_id) VALUES (?, ?)");
        $st->execute([$low, $high]);
        $conversationId = (int)$pdo->lastInsertId();
    }
}

// Verify membership
$st = $pdo->prepare("SELECT user_low_id, user_high_id FROM conversations WHERE id = ? LIMIT 1");
$st->execute([$conversationId]);
$c = $st->fetch();
if (!$c) fail(404, "Conversation not found");
if ($userId !== (int)$c['user_low_id'] && $userId !== (int)$c['user_high_id']) fail(403, "Not authorized");

try {
    $pdo->beginTransaction();

    // Insert message
    $ins = $pdo->prepare("INSERT INTO messages (conversation_id, sender_id, body) VALUES (?, ?, ?)");
    $ins->execute([$conversationId, $userId, $body]);
    $mid = (int)$pdo->lastInsertId();

    // Update conversation preview + updated_at (UTC)
    $upd = $pdo->prepare("UPDATE conversations SET last_message_text = ?, last_sender_id = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?");
    $upd->execute([$body, $userId, $conversationId]);

    // Fetch timestamp of new message
    $sel = $pdo->prepare("SELECT created_at FROM messages WHERE id = ?");
    $sel->execute([$mid]);
    $row = $sel->fetch();

    $pdo->commit();

    echo json_encode([
        "success" => true,
        "conversation_id" => $conversationId,
        "message" => [
            "id"         => $mid,
            "body"       => $body,
            "created_at" => $row['created_at'],
            "is_me"      => true
        ]
    ]);
} catch (Throwable $t) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    fail(500, "Send failed");
}