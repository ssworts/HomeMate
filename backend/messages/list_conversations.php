<?php
declare(strict_types=1);
header('Content-Type: application/json');
session_start();
if (!isset($_SESSION['user_id'])) { http_response_code(401); echo json_encode(['error'=>'Not authenticated']); exit; }
$uid = (int)$_SESSION['user_id'];

require_once __DIR__ . '/../_db.php';

/*
 * UNREAD RULE (bullet-proof):
 * show dot if there exists at least one message in this conversation
 *   created AFTER my last_opened
 *   whose sender is NOT me
 */
$sql = "
SELECT
  c.id AS conversation_id,
  CASE WHEN c.user_low_id = :uid THEN c.user_high_id ELSE c.user_low_id END AS other_user_id,
  u.name AS other_user_name,
  c.last_message_text,
  c.updated_at AS last_message_time,
  EXISTS (
    SELECT 1
    FROM messages m
    LEFT JOIN conversation_reads r
      ON r.conversation_id = c.id AND r.user_id = :uid
    WHERE m.conversation_id = c.id
      AND m.sender_id <> :uid
      AND (r.last_opened IS NULL OR m.created_at > r.last_opened)
    LIMIT 1
  ) AS is_unread
FROM conversations c
JOIN users u
  ON u.id = CASE WHEN c.user_low_id = :uid THEN c.user_high_id ELSE c.user_low_id END
WHERE (c.user_low_id = :uid OR c.user_high_id = :uid)
ORDER BY c.updated_at DESC
";

$stmt = $pdo->prepare($sql);
$stmt->execute([':uid'=>$uid]);
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

$out = [];
foreach ($rows as $r) {
  $out[] = [
    'conversation_id'   => (int)$r['conversation_id'],
    'last_message_text' => $r['last_message_text'],
    'last_message_time' => $r['last_message_time'],
    'is_unread'         => (int)$r['is_unread'], // 0/1 (not a string)
    'other_user'        => ['id'=>(int)$r['other_user_id'], 'name'=>$r['other_user_name']],
  ];
}
echo json_encode(['conversations'=>$out]);
