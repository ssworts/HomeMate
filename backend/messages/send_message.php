<?php
declare(strict_types=1);
header('Content-Type: application/json');
session_start();
if (!isset($_SESSION['user_id'])) { http_response_code(401); echo json_encode(['error'=>'Not authenticated']); exit; }
$senderId = (int)$_SESSION['user_id'];

$in = json_decode(file_get_contents('php://input'), true);
$cid  = isset($in['conversation_id']) ? (int)$in['conversation_id'] : 0;
$body = trim((string)($in['body'] ?? ''));
if ($cid <= 0 || $body === '') { http_response_code(400); echo json_encode(['error'=>'conversation_id and body required']); exit; }
if (mb_strlen($body) > 200) { http_response_code(400); echo json_encode(['error'=>'Message too long (max 200 chars).']); exit; }

require_once __DIR__ . '/../_db.php';

/* membership */
$chk = $pdo->prepare("SELECT 1 FROM conversations WHERE id=? AND (user_low_id=? OR user_high_id=?)");
$chk->execute([$cid, $senderId, $senderId]);
if (!$chk->fetchColumn()) { http_response_code(403); echo json_encode(['error'=>'Forbidden']); exit; }

try {
  $pdo->beginTransaction();

  $ins = $pdo->prepare("INSERT INTO messages (conversation_id, sender_id, body, created_at) VALUES (:cid,:sid,:body,NOW())");
  $ins->execute([':cid'=>$cid, ':sid'=>$senderId, ':body'=>$body]);
  $id = (int)$pdo->lastInsertId();

  $upd = $pdo->prepare("UPDATE conversations SET last_message_text=:body, last_sender_id=:sid, updated_at=NOW() WHERE id=:cid");
  $upd->execute([':body'=>$body, ':sid'=>$senderId, ':cid'=>$cid]);

  $pdo->commit();

  echo json_encode(['ok'=>true,'message'=>[
    'id'=>$id,'conversation_id'=>$cid,'sender_id'=>$senderId,'body'=>$body,'created_at'=>date('c'),'is_me'=>true
  ]]);
} catch (Throwable $e) {
  if ($pdo->inTransaction()) $pdo->rollBack();
  http_response_code(500);
  echo json_encode(['error'=>'Server error: '.$e->getMessage()]);
}
