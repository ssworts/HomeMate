<?php
// backend/settings.php

// DB credentials – same ones you're using elsewhere
$DB_HOST = "localhost";
$DB_USER = **REMOVED_USER**;
$DB_PASS = **REMOVED_PASS**;
$DB_NAME = "**REMOVED_DB**";

$conn = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "ok"    => false,
        "error" => "db_connection_failed",
        "details" => $conn->connect_error,
    ]);
    exit;
}

$conn->set_charset("utf8mb4");
