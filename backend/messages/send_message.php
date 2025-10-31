<?php
require_once __DIR__ . '/_bootstrap.php';

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$conversationId = isset($input['conversation_id']) ? (int)$input['conversation_id'] : 0;
$body = isset($input['body']) ? trim((string)$input['body']) : '';

$body = isset($input['body']) ? trim((string)$input['body']) : '';

if ($conversationId <= 0 || $body === '') fail(400, "conversation_id and body required");

// ✅ new size check
if (mb_strlen($body) > 200) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "error"   => "Message too long (max 200 characters)."
    ]);
    exit;
}


if ($conversationId <= 0 || $body === '') fail(400, "conversation_id and body required");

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
