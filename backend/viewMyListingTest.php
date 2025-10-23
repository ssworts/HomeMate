<?php
header("Content-Type: application/json");
session_start();

echo json_encode([
  'session' => $_SESSION,
  'hint' => 'If session is empty, you are not logged in in THIS tab/origin.'
], JSON_PRETTY_PRINT);