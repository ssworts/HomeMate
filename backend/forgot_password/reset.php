<?php
// Verify OTP + set new password (NO email here) — no complexity constraints
header('Content-Type: application/json');
error_reporting(E_ALL); ini_set('display_errors', '1');

// Inline DB (use your values)
$DB_HOST = "localhost";
$DB_NAME = "**REMOVED_DB**";
$DB_USER = **REMOVED_USER**;
$DB_PASS = **REMOVED_PASS**;

function read_input(): array {
  $ct = $_SERVER['CONTENT_TYPE'] ?? '';
  if (stripos($ct, 'application/json') !== false) {
    return (array) json_decode(file_get_contents('php://input'), true);
  }
  return $_POST;
}
function fail($msg, $code=400){ http_response_code($code); echo json_encode(['ok'=>false,'error'=>$msg]); exit; }
function ok($msg){ echo json_encode(['ok'=>true,'message'=>$msg]); exit; }

try {
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);

  $in = read_input();
  $email = filter_var(trim($in['email'] ?? ''), FILTER_VALIDATE_EMAIL);
  $otp   = trim($in['otp'] ?? '');
  $newPw = (string)($in['new_password'] ?? '');

  if (!$email)                        fail('Invalid email');
  if (!preg_match('/^\d{6}$/', $otp)) fail('Invalid code');

  // If you want to allow truly empty passwords, delete this next line:
  if ($newPw === '')                  fail('Password cannot be empty');

  $pdo = new PDO("mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4", $DB_USER, $DB_PASS, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
  ]);

  $pdo->beginTransaction();

  // latest, unexpired, unused OTP
  $sel = $pdo->prepare(
    "SELECT * FROM password_resets
     WHERE email = ? AND used = 0 AND expires_at > NOW()
     ORDER BY id DESC LIMIT 1"
  );
  $sel->execute([$email]);
  $row = $sel->fetch();
  if (!$row) { $pdo->rollBack(); fail('Invalid or expired code'); }

  if ((int)$row['attempts'] >= 5) { $pdo->rollBack(); fail('Too many attempts. Request a new code.', 429); }

  // count attempt
  $pdo->prepare("UPDATE password_resets SET attempts = attempts + 1 WHERE id = ?")
      ->execute([$row['id']]);

  // verify OTP
  if (!password_verify($otp, $row['otp_hash'])) {
    $pdo->rollBack();
    fail('Invalid code');
  }

  // set new password (no constraints) and mark OTP used
  $hash = password_hash($newPw, PASSWORD_DEFAULT);
  $pdo->prepare("UPDATE users SET password_hash = ? WHERE email = ?")->execute([$hash, $email]);
  $pdo->prepare("UPDATE password_resets SET used = 1 WHERE id = ?")->execute([$row['id']]);

  $pdo->commit();
  ok('Password has been reset.');
} catch (Throwable $e) {
  if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
  fail('Server error', 500);
}
