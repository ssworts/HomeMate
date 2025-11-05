<?php
declare(strict_types=1);
header('Content-Type: application/json');
session_start();
if (!isset($_SESSION['user_id'])) { http_response_code(401); echo json_encode(['error'=>'Not authenticated']); exit; }
$uid = (int)$_SESSION['user_id'];

$in = json_decode(file_get_contents('php://input'), true);
$cid = isset($in['conversation_id']) ? (int)$in['conversation_id'] : 0;
if ($cid <= 0) { http_response_code(400); echo json_encode(['error'=>'conversation_id required']); exit; }

require_once __DIR__ . '/../_db.php';

/* ensure membership */
$chk = $pdo->prepare("SELECT 1 FROM conversations WHERE id=? AND (user_low_id=? OR user_high_id=?)");
$chk->execute([$cid, $uid, $uid]);
if (!$chk->fetchColumn()) { http_response_code(403); echo json_encode(['error'=>'Forbidden']); exit; }

/* upsert */
$stmt = $pdo->prepare("
  INSERT INTO conversation_reads (user_id, conversation_id, last_opened)
  VALUES (:uid,:cid,NOW())
  ON DUPLICATE KEY UPDATE last_opened = NOW()
");
$stmt->execute([':uid'=>$uid, ':cid'=>$cid]);

echo json_encode(['ok'=>true]);
