<?php
require_once __DIR__ . '/_bootstrap.php';

$sql = "
SELECT
  c.id AS conversation_id,
  CASE WHEN c.user_low_id = :me THEN c.user_high_id ELSE c.user_low_id END AS other_id,
  c.last_message_text,
  c.updated_at AS last_message_time
FROM conversations c
WHERE c.user_low_id = :me OR c.user_high_id = :me
ORDER BY c.updated_at DESC
";
$st = $pdo->prepare($sql);
$st->execute([':me' => $userId]);
$rows = $st->fetchAll();

$conversations = [];
if ($rows) {
    $otherIds = array_values(array_unique(array_map(fn($r)=> (int)$r['other_id'], $rows)));
    $otherMap = [];
    if ($otherIds) {
        $in  = implode(',', array_fill(0, count($otherIds), '?'));
        $stU = $pdo->prepare("SELECT id, name, avatar_path FROM users WHERE id IN ($in)");
        $stU->execute($otherIds);
        foreach ($stU->fetchAll() as $u) $otherMap[(int)$u['id']] = $u;
    }

    foreach ($rows as $r) {
        $oid = (int)$r['other_id'];
        $u = $otherMap[$oid] ?? ['id' => $oid, 'name' => 'Unknown', 'avatar_path' => null];
        $conversations[] = [
            "conversation_id"   => (int)$r['conversation_id'],
            "other_user"        => [
                "id"          => (int)$u['id'],
                "name"        => $u['name'],
                "avatar_path" => $u['avatar_path']
            ],
            "last_message_text" => $r['last_message_text'],
            "last_message_time" => $r['last_message_time'],
        ];
    }
}

echo json_encode(["success" => true, "conversations" => $conversations]);
