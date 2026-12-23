<?php
// One API file handles recipes, recipe details, and account registration.
header("Content-Type: application/json; charset=UTF-8");

// Database connection used by every action below.
$host = "localhost";
$dbname = "pantrypal";
$username = "root";
$password = ""; // Add your MySQL password here if you have one.

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
         PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database connection failed. Check the settings at the top of api/api.php and import the SQL file."]);
    exit;
}

$action = $_GET["action"] ?? "recipes";

// ACTION 1: Return all recipes, or filter them by ingredients, time, or category.
if ($action === "recipes") {
    try {
        $sql = "SELECT * FROM recipes WHERE 1=1";
        $params = [];

        if (isset($_GET["max_time"]) && $_GET["max_time"] !== "") {
            $maxTime = filter_var($_GET["max_time"], FILTER_VALIDATE_INT);
            if ($maxTime === false || $maxTime < 1 || $maxTime > 600) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "Cooking time filter is invalid."]);
                exit;
            }
            $sql .= " AND cooking_time <= ?";
            $params[] = $maxTime;
        }

        if (!empty($_GET["category"])) {
            $category = trim($_GET["category"]);
            $allowedCategories = ["Egyptian", "Quick", "Beginner", "featured"];
            if (!in_array($category, $allowedCategories, true)) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "Unknown recipe category."]);
                exit;
            }
            if ($category === "Egyptian") $sql .= " AND cuisine = 'Egyptian'";
            if ($category === "Quick") $sql .= " AND cooking_time <= 15";
            if ($category === "Beginner") $sql .= " AND beginner = 1";
            if ($category === "featured") $sql .= " ORDER BY id ASC LIMIT 3";
        }

        if (!empty($_GET["ingredients"])) {
            $requested = array_filter(array_map("trim", explode(",", $_GET["ingredients"])));
            $allowedIngredients = ["fava beans", "tomato", "onion", "lentils", "carrot", "eggs", "cheese", "milk", "pasta", "chicken", "rice"];
            if (count($requested) > 11 || count(array_diff($requested, $allowedIngredients)) > 0) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "One or more selected ingredients are invalid."]);
                exit;
            }
            $conditions = [];
            foreach ($requested as $ingredient) {
                $conditions[] = "ingredients LIKE ?";
                $params[] = "%\"" . $ingredient . "\"%";
            }
            if ($conditions) $sql .= " AND (" . implode(" OR ", $conditions) . ")";
        }

        if (strpos($sql, "ORDER BY") === false) $sql .= " ORDER BY id ASC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $recipes = $stmt->fetchAll();

        foreach ($recipes as &$recipe) {
            $recipe["ingredients"] = json_decode($recipe["ingredients"], true) ?: [];
            $recipe["steps"] = json_decode($recipe["steps"], true) ?: [];
            $recipe["time"] = (int)$recipe["cooking_time"];
            $recipe["calories"] = (int)$recipe["calories"];
            $recipe["beginner"] = (bool)$recipe["beginner"];
            unset($recipe["cooking_time"]);
        }
        echo json_encode(["success" => true, "recipes" => $recipes]);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Unable to retrieve recipes right now."]);
    }
    exit;
}

// ACTION 2: Return the details of one recipe.
if ($action === "recipe") {
    $id = filter_var($_GET["id"] ?? null, FILTER_VALIDATE_INT);
    if (!$id || $id < 1) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Invalid recipe ID."]);
        exit;
    }

    try {
        $stmt = $pdo->prepare("SELECT * FROM recipes WHERE id = ?");
        $stmt->execute([$id]);
        $recipe = $stmt->fetch();
        if (!$recipe) {
            http_response_code(404);
            echo json_encode(["success" => false, "message" => "Recipe not found."]);
            exit;
        }
        $recipe["ingredients"] = json_decode($recipe["ingredients"], true) ?: [];
        $recipe["steps"] = json_decode($recipe["steps"], true) ?: [];
        $recipe["time"] = (int)$recipe["cooking_time"];
        $recipe["calories"] = (int)$recipe["calories"];
        unset($recipe["cooking_time"]);
        echo json_encode(["success" => true, "recipe" => $recipe]);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Unable to retrieve this recipe right now."]);
    }
    exit;
}

// ACTION 3: Validate registration details and save a new user.
if ($action === "signup") {
    if ($_SERVER["REQUEST_METHOD"] !== "POST") {
        http_response_code(405);
        echo json_encode(["success" => false, "message" => "Use the POST method."]);
        exit;
    }

    $input = json_decode(file_get_contents("php://input"), true);
    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Invalid request data."]);
        exit;
    }

    $name = trim($input["name"] ?? "");
    $email = trim($input["email"] ?? "");
    $userPassword = $input["password"] ?? "";
    $confirmPassword = $input["confirmPassword"] ?? "";

    if (!preg_match("/^[A-Za-z][A-Za-z .'-]{1,79}$/", $name)) {
        http_response_code(422);
        echo json_encode(["success" => false, "message" => "Enter a valid name using 2 to 80 letters."]);
        exit;
    }
    if (strlen($email) > 120 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(422);
        echo json_encode(["success" => false, "message" => "Enter a valid email address."]);
        exit;
    }
    if (strlen($userPassword) < 8 || strlen($userPassword) > 72 ||
        !preg_match("/[A-Za-z]/", $userPassword) || !preg_match("/[0-9]/", $userPassword)) {
        http_response_code(422);
        echo json_encode(["success" => false, "message" => "Password must be 8 to 72 characters and contain a letter and a number."]);
        exit;
    }
    if ($userPassword !== $confirmPassword) {
        http_response_code(422);
        echo json_encode(["success" => false, "message" => "Passwords do not match."]);
        exit;
    }

    try {
        $check = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $check->execute([$email]);
        if ($check->fetch()) {
            http_response_code(409);
            echo json_encode(["success" => false, "message" => "An account with this email already exists."]);
            exit;
        }

        $hash = password_hash($userPassword, PASSWORD_DEFAULT);
        $insert = $pdo->prepare("INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)");
        $insert->execute([$name, $email, $hash]);
        http_response_code(201);
        echo json_encode(["success" => true, "message" => "Your account has been created successfully."]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Could not create the account. Please try again."]);
    }
    exit;
}

http_response_code(400);
echo json_encode(["success" => false, "message" => "Unknown API action."]);
?>
