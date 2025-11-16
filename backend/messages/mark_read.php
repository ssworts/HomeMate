
<?php
require_once __DIR__ . '/_bootstrap.php';

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$conversationId = isset($input['conversation_id']) ? (int)$input['conversation_id'] : 0;
if ($conversationId <= 0) fail(400, "conversation_id required");

// verify membership
$st = $pdo->prepare("SELECT 1 FROM conversations WHERE id=? AND (user_low_id=? OR user_high_id=?)");
$st->execute([$conversationId, $userId, $userId]);
if (!$st->fetch()) fail(403, "Not authorized");

$pdo->prepare("
  INSERT INTO conversation_reads (user_id, conversation_id, last_opened)
  VALUES (?, ?, UTC_TIMESTAMP())
  ON DUPLICATE KEY UPDATE last_opened = UTC_TIMESTAMP()
")->execute([$userId, $conversationId]);

echo json_encode(["success" => true]);
