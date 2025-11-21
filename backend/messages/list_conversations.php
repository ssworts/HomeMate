<?php
require_once __DIR__ . '/_bootstrap.php';

/**
 * list_conversations.php
 * Returns all conversations for the logged-in user with:
 *  - other_user { id, username, avatar_path }
 *  - last_message_text, last_message_time
 *  - is_unread (true if latest message is after user's last_opened)
 */

$sql = "
SELECT
  c.id AS conversation_id,
  CASE WHEN c.user_low_id = :me THEN c.user_high_id ELSE c.user_low_id END AS other_id,
  c.last_message_text,
  c.last_sender_id,
  c.updated_at AS last_message_time,
  (cr.last_opened IS NULL OR cr.last_opened < c.updated_at) AS is_unread
FROM conversations c
LEFT JOIN conversation_reads cr
  ON cr.conversation_id = c.id AND cr.user_id = :me
WHERE c.user_low_id = :me OR c.user_high_id = :me
ORDER BY c.updated_at DESC
";

$st = $pdo->prepare($sql);
$st->execute([':me' => $userId]);
$rows = $st->fetchAll();

$conversations = [];

if ($rows) {
    // Collect unique other user IDs to fetch names/avatars in one query
    $otherIds = array_values(array_unique(array_map(fn($r) => (int)$r['other_id'], $rows)));

    $otherMap = [];
    if ($otherIds) {
        $in = implode(',', array_fill(0, count($otherIds), '?'));

        // ✔ YOUR CHANGE: selecting username instead of name
        $stU = $pdo->prepare("SELECT id, username, avatar_path FROM users WHERE id IN ($in)");
        $stU->execute($otherIds);

        foreach ($stU->fetchAll() as $u) {
            $otherMap[(int)$u['id']] = $u;
        }
    }

    foreach ($rows as $r) {
        $oid = (int)$r['other_id'];

        // ✔ YOUR CHANGE: username fallback instead of name
        $u   = $otherMap[$oid] ?? ['id' => $oid, 'username' => 'Unknown', 'avatar_path' => null];

        $conversations[] = [
            'conversation_id'   => (int)$r['conversation_id'],
            'other_user'        => [
                'id'          => (int)$u['id'],

                // ✔ YOUR CHANGE: username (kept)
                'username'    => $u['username'],

                'avatar_path' => $u['avatar_path'],
            ],
            'last_message_text' => $r['last_message_text'],
            'last_message_time' => $r['last_message_time'],

            // teammate’s unread logic preserved
            'is_unread'         => ((bool)$r['is_unread'] && (int)$r['last_sender_id'] !== $userId),
        ];
    }
}

echo json_encode([
    'success'       => true,
    'conversations' => $conversations,
]);
