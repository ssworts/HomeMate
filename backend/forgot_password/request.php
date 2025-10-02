<?php
// UB server — explicit messages for exists/doesn't exist
header('Content-Type: application/json');
error_reporting(E_ALL); ini_set('display_errors', '1');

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

function generate_otp(int $len = 6): string {
  return str_pad((string) random_int(0, 10**$len - 1), $len, '0', STR_PAD_LEFT);
}

try {
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok'=>false,'error'=>'Method not allowed']); exit;
  }

  $in = read_input();
  $email = filter_var(trim($in['email'] ?? ''), FILTER_VALIDATE_EMAIL);
  if (!$email) {
    http_response_code(400);
    echo json_encode(['ok'=>false,'error'=>'Please provide a valid email.']); exit;
  }

  $pdo = new PDO("mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4", $DB_USER, $DB_PASS, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
  ]);

  // Check user existence
  $st = $pdo->prepare("SELECT 1 FROM users WHERE email = ? LIMIT 1");
  $st->execute([$email]);
  if (!$st->fetchColumn()) {
    http_response_code(404);
    echo json_encode(['ok'=>false,'error'=>'Email does not exist.']); exit;
  }

  // Email exists → create + store OTP (hash)
  $otp = generate_otp();
  $otpHash = password_hash($otp, PASSWORD_DEFAULT);
  $ua = substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 255);
  $ip = $_SERVER['REMOTE_ADDR'] ?? null;

  $ins = $pdo->prepare(
    "INSERT INTO password_resets (email, otp_hash, expires_at, used, attempts, request_ip, user_agent)
     VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE), 0, 0, ?, ?)"
  );
  $ins->execute([$email, $otpHash, $ip, $ua]);

  // Optional: try to send mail (may not deliver on UB; harmless if it fails)
  @mail(
    $email,
    "Your HomeMate password reset code",
    "Your one-time code is: $otp\nIt expires in 15 minutes.",
    "From: HomeMate <no-reply@buffalo.edu>\r\nContent-Type: text/plain; charset=UTF-8"
  );

  // also drop to /tmp so TAs (or you via SSH) can check during testing
  @file_put_contents(sys_get_temp_dir()."/homemate_dev_mailbox.log",
    date('c')." | TO: $email | OTP: $otp\n", FILE_APPEND);

  echo json_encode(['ok'=>true,'message'=>'OTP has been sent to your email.']); // success
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'Server error']);
}
