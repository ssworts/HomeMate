<?php
require_once __DIR__ . '/_bootstrap.php';

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$other = isset($input['other_user_id']) ? (int)$input['other_user_id'] : 0;
if ($other <= 0 || $other === $userId) fail(400, "Invalid other_user_id");

// Make sure other user exists
$st = $pdo->prepare("SELECT id FROM users WHERE id = ?");
$st->execute([$other]);
if (!$st->fetch()) fail(404, "User not found");

// Canonical pair -> one row per pair
$low  = min($userId, $other);
$high = max($userId, $other);

// Try to find existing conversation
$st = $pdo->prepare("SELECT id FROM conversations WHERE user_low_id = ? AND user_high_id = ? LIMIT 1");
$st->execute([$low, $high]);
$existing = $st->fetch();

if ($existing) {
    echo json_encode(["success" => true, "conversation_id" => (int)$existing['id']]);
    exit;
}

// Create new conversation
$st = $pdo->prepare("INSERT INTO conversations (user_low_id, user_high_id) VALUES (?, ?)");
$st->execute([$low, $high]);
echo json_encode(["success" => true, "conversation_id" => (int)$pdo->lastInsertId()]);
