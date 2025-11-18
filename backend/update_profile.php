<?php
/******************************************************
 * update_profile.php  — session-based, PDO, safe updates
 * Saves: username, email, password, gender, petFriendly,
 *        noSmoking, age, occupation, about, avatar_path
 ******************************************************/

ini_set('display_errors', 1);
error_reporting(E_ALL);

// ---- Session auth ----
session_start();

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(["success" => false, "error" => "Not authenticated"]);
    exit;
}

$userId = (int) $_SESSION['user_id'];

// ---- DB ----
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

/******************************************************
 * GET — return profile
 ******************************************************/
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $st = $pdo->prepare("
            SELECT
                username,
                name,
                email,
                gender,
                pet_friendly,
                no_smoking,
                age,
                occupation,
                about,
                avatar_path
            FROM users
            WHERE id = ?
            LIMIT 1
        ");
        $st->execute([$userId]);
        $row = $st->fetch();

        if (!$row) {
            http_response_code(404);
            echo json_encode(["success" => false, "error" => "User not found"]);
            exit;
        }

        echo json_encode([
            "success" => true,
            "profile" => [
                "username"     => $row["username"] ?? "",
                "name"         => $row["name"] ?? "",
                "email"        => $row["email"] ?? "",
                "gender"       => $row["gender"] ?? "",
                "pet_friendly" => (int)($row["pet_friendly"] ?? 0),
                "no_smoking"   => (int)($row["no_smoking"] ?? 0),
                "age"          => $row["age"] !== null ? (int)$row["age"] : null,
                "occupation"   => $row["occupation"] ?? "",
                "about"        => $row["about"] ?? "",
                "avatar_path"  => $row["avatar_path"] ?? ""
            ]
        ]);
        exit;

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => "Failed to load profile"]);
        exit;
    }
}

/******************************************************
 * Helpers
 ******************************************************/
function clean_name($s, $max = 80) {
    $s = trim((string)$s);
    if ($s === '') return null;
    $s = preg_replace("/[^A-Za-zÀ-ÿ' -]/u", "", $s);
    if ($s === '') return null;
    return mb_substr($s, 0, $max);
}

function get_bool($arr, $k1, $k2 = null) {
    $v = null;
    if (isset($arr[$k1])) $v = $arr[$k1];
    elseif ($k2 && isset($arr[$k2])) $v = $arr[$k2];
    if ($v === null) return null;
    return filter_var($v, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
}

function valid_gender($g) {
    if ($g === null || $g === '') return null;
    $g = strtolower(trim($g));
    $allowed = ['male','female','other'];
    return in_array($g, $allowed, true) ? ucfirst($g) : null;
}

function validate_email($email) {
    return (bool) filter_var($email, FILTER_VALIDATE_EMAIL);
}

function email_taken(PDO $pdo, $email, $userId) {
    $st = $pdo->prepare("SELECT COUNT(*) FROM users WHERE email = ? AND id <> ?");
    $st->execute([$email, $userId]);
    return (int)$st->fetchColumn() > 0;
}

function clean_text($s, $max = 1000) {
    $s = trim((string)$s);
    if ($s === '') return null;
    return mb_substr($s, 0, $max);
}

/******************************************************
 * Parse input (JSON or multipart)
 ******************************************************/
$ct = $_SERVER['CONTENT_TYPE'] ?? '';
$isJson      = stripos($ct, "application/json") !== false;
$isMultipart = stripos($ct, "multipart/form-data") !== false;

$newUsername    = null;
$newName        = null;
$newEmail       = null;
$newPasswordHash = null;
$newGender      = null;
$newPetFriendly = null;
$newNoSmoking   = null;
$newAge         = null;
$newOccupation  = null;
$newAbout       = null;
$newAvatarPath  = null;

try {

    /*******************************
     * JSON INPUT
     *******************************/
    if ($isJson) {
        $body = json_decode(file_get_contents("php://input"), true) ?? [];

        // Username
        if (array_key_exists('username', $body)) {
            $u = trim($body['username']);
            if ($u !== '') {
                if (!preg_match('/^[A-Za-z0-9_]{3,30}$/', $u)) {
                    http_response_code(400);
                    echo json_encode(["success" => false, "error" => "Invalid username"]);
                    exit;
                }
                $st = $pdo->prepare("SELECT COUNT(*) FROM users WHERE username = ? AND id <> ?");
                $st->execute([$u, $userId]);
                if ((int)$st->fetchColumn() > 0) {
                    http_response_code(409);
                    echo json_encode(["success" => false, "error" => "Username already taken"]);
                    exit;
                }
                $newUsername = $u;
            }
        }

        // Name
        if (array_key_exists('name', $body)) {
            $nm = clean_name($body['name'], 80);
            if ($body['name'] !== '' && $nm === null) {
                http_response_code(400);
                echo json_encode(["success" => false, "error" => "Invalid name"]);
                exit;
            }
            $newName = $nm;
        }

        // Email
        if (array_key_exists('email', $body)) {
            $candidate = trim($body['email']);
            if ($candidate !== '') {
                if (!validate_email($candidate)) {
                    http_response_code(400);
                    echo json_encode(["success" => false, "error" => "Invalid email"]);
                    exit;
                }
                if (email_taken($pdo, $candidate, $userId)) {
                    http_response_code(409);
                    echo json_encode(["success" => false, "error" => "Email already in use"]);
                    exit;
                }
                $newEmail = $candidate;
            }
        }

        // Password
        if (array_key_exists("password", $body)) {
            $pw = $body["password"];
            if ($pw !== "") {
                if (!preg_match('/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/', $pw)) {
                    http_response_code(400);
                    echo json_encode(["success" => false, "error" => "Password does not meet complexity requirements"]);
                    exit;
                }
                $newPasswordHash = password_hash($pw, PASSWORD_DEFAULT);
            }
        }

        // Gender
        if (array_key_exists('gender', $body)) {
            $newGender = valid_gender($body['gender']);
            if ($body['gender'] !== '' && $newGender === null) {
                http_response_code(400);
                echo json_encode(["success" => false, "error" => "Invalid gender"]);
                exit;
            }
        }

        // Pet friendly / no smoking
        $pf = get_bool($body, 'petFriendly', 'pet_friendly');
        if ($pf !== null) $newPetFriendly = $pf ? 1 : 0;

        $ns = get_bool($body, 'noSmoking', 'no_smoking');
        if ($ns !== null) $newNoSmoking = $ns ? 1 : 0;

        // Age
        if (array_key_exists('age', $body)) {
            $age = (int)$body['age'];
            if ($age !== 0) {
                if ($age < 18 || $age > 120) {
                    http_response_code(400);
                    echo json_encode(["success" => false, "error" => "Invalid age"]);
                    exit;
                }
                $newAge = $age;
            }
        }

        // Occupation + about
        if (array_key_exists('occupation', $body)) $newOccupation = clean_text($body['occupation'], 255);
        if (array_key_exists('about', $body))      $newAbout      = clean_text($body['about'], 2000);

    }

    /*******************************
     * MULTIPART INPUT
     *******************************/
    elseif ($isMultipart) {

        // Username
        if (isset($_POST['username'])) {
            $u = trim($_POST['username']);
            if ($u !== '') {
                if (!preg_match('/^[A-Za-z0-9_]{3,30}$/', $u)) {
                    http_response_code(400);
                    echo json_encode(["success" => false, "error" => "Invalid username"]);
                    exit;
                }
                $st = $pdo->prepare("SELECT COUNT(*) FROM users WHERE username = ? AND id <> ?");
                $st->execute([$u, $userId]);
                if ((int)$st->fetchColumn() > 0) {
                    http_response_code(409);
                    echo json_encode(["success" => false, "error" => "Username already taken"]);
                    exit;
                }
                $newUsername = $u;
            }
        }

        // Name
        if (isset($_POST['name'])) {
            $nm = clean_name($_POST['name'], 80);
            if ($_POST['name'] !== '' && $nm === null) {
                http_response_code(400);
                echo json_encode(["success" => false, "error" => "Invalid name"]);
                exit;
            }
            $newName = $nm;
        }

        // Email
        if (isset($_POST['email'])) {
            $candidate = trim($_POST['email']);
            if ($candidate !== '') {
                if (!validate_email($candidate)) {
                    http_response_code(400);
                    echo json_encode(["success" => false, "error" => "Invalid email"]);
                    exit;
                }
                if (email_taken($pdo, $candidate, $userId)) {
                    http_response_code(409);
                    echo json_encode(["success" => false, "error" => "Email already in use"]);
                    exit;
                }
                $newEmail = $candidate;
            }
        }

        // Password
        if (isset($_POST['password'])) {
            $pw = $_POST['password'];
            if ($pw !== "") {
                if (strlen($pw) < 8) {
                    http_response_code(400);
                    echo json_encode(["success" => false, "error" => "Password must be at least 8 characters"]);
                    exit;
                }
                $newPasswordHash = password_hash($pw, PASSWORD_DEFAULT);
            }
        }

        // Gender
        if (isset($_POST['gender'])) {
            $newGender = valid_gender($_POST['gender']);
            if ($_POST['gender'] !== '' && $newGender === null) {
                http_response_code(400);
                echo json_encode(["success" => false, "error" => "Invalid gender"]);
                exit;
            }
        }

        // Pet friendly / no smoking
        $pf = get_bool($_POST, 'petFriendly', 'pet_friendly');
        if ($pf !== null) $newPetFriendly = $pf ? 1 : 0;

        $ns = get_bool($_POST, 'noSmoking', 'no_smoking');
        if ($ns !== null) $newNoSmoking = $ns ? 1 : 0;

        // Age
        if (isset($_POST['age']) && $_POST['age'] !== '') {
            $age = (int)$_POST['age'];
            if ($age < 18 || $age > 120) {
                http_response_code(400);
                echo json_encode(["success" => false, "error" => "Invalid age"]);
                exit;
            }
            $newAge = $age;
        }

        // Occupation + About
        if (isset($_POST['occupation'])) $newOccupation = clean_text($_POST['occupation'], 255);
        if (isset($_POST['about']))      $newAbout      = clean_text($_POST['about'], 2000);

        // Avatar upload (unchanged teammate logic)
        if (!empty($_FILES['avatar']) && $_FILES['avatar']['error'] !== UPLOAD_ERR_NO_FILE) {
            $file = $_FILES['avatar'];
            if ($file['error'] !== UPLOAD_ERR_OK) {
                http_response_code(400);
                echo json_encode(["success" => false, "error" => "File upload error"]);
                exit;
            }
            if ($file['size'] > 5 * 1024 * 1024) {
                http_response_code(400);
                echo json_encode(["success" => false, "error" => "Avatar too large"]);
                exit;
            }
            $finfo = new finfo(FILEINFO_MIME_TYPE);
            $mime  = $finfo->file($file['tmp_name']);
            $allowed = [
                'image/jpeg' => '.jpg',
                'image/png'  => '.png',
                'image/webp' => '.webp'
            ];
            if (!isset($allowed[$mime])) {
                http_response_code(400);
                echo json_encode(["success" => false, "error" => "Invalid image"]);
                exit;
            }

            $uploadDir = __DIR__ . "/uploads/avatars";
            if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

            $ext = $allowed[$mime];
            $basename = "user{$userId}_" . time() . "_" . bin2hex(random_bytes(4)) . $ext;
            $dest = $uploadDir . "/" . $basename;

            if (!move_uploaded_file($file['tmp_name'], $dest)) {
                http_response_code(500);
                echo json_encode(["success" => false, "error" => "Failed to save avatar"]);
                exit;
            }

            $newAvatarPath = "uploads/avatars/" . $basename;
        }

    }

    else {
        http_response_code(415);
        echo json_encode(["success" => false, "error" => "Unsupported content type"]);
        exit;
    }

} catch (Throwable $t) {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "Invalid request"]);
    exit;
}

/******************************************************
 * No changes provided?
 ******************************************************/
if ($newUsername === null &&
    $newName === null &&
    $newEmail === null &&
    $newPasswordHash === null &&
    $newGender === null &&
    $newPetFriendly === null &&
    $newNoSmoking === null &&
    $newAge === null &&
    $newOccupation === null &&
    $newAbout === null &&
    $newAvatarPath === null) {

    http_response_code(400);
    echo json_encode(["success" => false, "error" => "No changes provided"]);
    exit;
}

/******************************************************
 * Build UPDATE dynamically
 ******************************************************/
$sets = [];
$params = [];

if ($newUsername !== null)     { $sets[] = "username = ?";      $params[] = $newUsername; }
if ($newName !== null)         { $sets[] = "name = ?";          $params[] = $newName; }
if ($newEmail !== null)        { $sets[] = "email = ?";         $params[] = $newEmail; }
if ($newPasswordHash !== null) { $sets[] = "password_hash = ?"; $params[] = $newPasswordHash; }
if ($newGender !== null)       { $sets[] = "gender = ?";        $params[] = $newGender; }
if ($newPetFriendly !== null)  { $sets[] = "pet_friendly = ?";  $params[] = $newPetFriendly; }
if ($newNoSmoking !== null)    { $sets[] = "no_smoking = ?";    $params[] = $newNoSmoking; }
if ($newAge !== null)          { $sets[] = "age = ?";           $params[] = $newAge; }
if ($newOccupation !== null)   { $sets[] = "occupation = ?";    $params[] = $newOccupation; }
if ($newAbout !== null)        { $sets[] = "about = ?";         $params[] = $newAbout; }
if ($newAvatarPath !== null)   { $sets[] = "avatar_path = ?";   $params[] = $newAvatarPath; }

$params[] = $userId;

$sql = "UPDATE users SET " . implode(", ", $sets) . " WHERE id = ?";

/******************************************************
 * Execute update
 ******************************************************/
try {
    $pdo->beginTransaction();
    $st = $pdo->prepare($sql);
    $st->execute($params);
    $pdo->commit();

} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(["success" => false, "error" => "Failed to update profile"]);
    exit;
}

/******************************************************
 * Success response
 ******************************************************/
echo json_encode([
    "success" => true,
    "updated" => [
        "username"     => $newUsername     !== null ? "updated" : "unchanged",
        "name"         => $newName         !== null ? "updated" : "unchanged",
        "email"        => $newEmail        !== null ? "updated" : "unchanged",
        "password"     => $newPasswordHash !== null ? "updated" : "unchanged",
        "gender"       => $newGender       !== null ? $newGender : "unchanged",
        "pet_friendly" => $newPetFriendly  !== null ? $newPetFriendly : "unchanged",
        "no_smoking"   => $newNoSmoking    !== null ? $newNoSmoking : "unchanged",
        "age"          => $newAge          !== null ? $newAge : "unchanged",
        "occupation"   => $newOccupation   !== null ? "updated" : "unchanged",
        "about"        => $newAbout        !== null ? "updated" : "unchanged",
        "avatar_path"  => $newAvatarPath   !== null ? $newAvatarPath : "unchanged"
    ]
]);
