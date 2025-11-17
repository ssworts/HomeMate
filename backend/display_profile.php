<?php
/******************************************************
 * display_profile.php — public profile fetch by user_id
 * Returns: { success, profile: { user_id, name, gender, age,
 *           occupation, about, pet_friendly, no_smoking,
 *           avatar_path, address, roommates, username } }
 * Notes:
 * - No session required (public view)
 * - Email is never returned
 * - Address/roommates are pulled from posts via users.listings -> posts.post_id
 ******************************************************/

ini_set('display_errors', 1);
error_reporting(E_ALL);
header('Content-Type: application/json');

// --- Require GET with user_id ---
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["success" => false, "error" => "Method not allowed"]);
    exit;
}

$userId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;
if ($userId <= 0) {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "Missing or invalid user_id"]);
    exit;
}

// --- DB creds/style copied from update_profile.php ---
$host = "localhost";
$db   = "**REMOVED_DB**";
$user = **REMOVED_USER**;
$pass = **REMOVED_PASS**;

try {
    $dsn = "mysql:host=$host;dbname=$db;charset=utf8mb4";
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "error" => "DB connection failed"]);
    exit;
}

// --- Fetch core public fields from users ---
try {
    $st = $pdo->prepare("
        SELECT
            id            AS user_id,
            username,        -- (Your added field)
            name,
            gender,
            age,
            occupation,
            about,
            pet_friendly,
            no_smoking,
            avatar_path,
            listings      -- FK (or link) to posts.post_id
        FROM users
        WHERE id = ?
        LIMIT 1
    ");
    $st->execute([$userId]);
    $u = $st->fetch();
    $listingId = isset($u['listings']) ? (int)$u['listings'] : 0;

    if (!$u) {
        http_response_code(404);
        echo json_encode(["success" => false, "error" => "User not found"]);
        exit;
    }

    // --- Default address/roommates to null; populate from posts if listings is present ---
    $address   = null;
    $roommates = null;

    if (!empty($u['listings'])) {
        $stP = $pdo->prepare("SELECT addr AS address, roommates FROM posts WHERE post_id = ? LIMIT 1");
        $stP->execute([$listingId]);
        $post = $stP->fetch();

        if ($post) {
            $address   = isset($post['address']) ? trim($post['address']) : null;
            $roommates = isset($post['roommates']) ? trim($post['roommates']) : null;
        }
    }

    // Build the public profile payload (email excluded by design)
    $profile = [
        "user_id"      => (int)$u["user_id"],
        "username"     => $u["username"] ?? "",   // <-- YOUR ADDITION (kept)
        "name"         => $u["name"] ?? "",
        "gender"       => $u["gender"] ?? null,
        "age"          => isset($u["age"]) ? (int)$u["age"] : null,
        "occupation"   => $u["occupation"] ?? "",
        "about"        => $u["about"] ?? "",
        "pet_friendly" => isset($u["pet_friendly"]) ? (int)$u["pet_friendly"] : null,
        "no_smoking"   => isset($u["no_smoking"])   ? (int)$u["no_smoking"]   : null,
        "avatar_path"  => $u["avatar_path"] ?? null,
        // From posts:
        "address"      => $address,
        "roommates"    => $roommates,
    ];

    echo json_encode(["success" => true, "profile" => $profile]);
    exit;

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "error" => "Query failed"]);
    exit;
}
