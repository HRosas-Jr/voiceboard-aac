<?php
// Database settings (XAMPP local defaults)
$host = 'localhost';
$dbname = 'aac_board';
$username = 'root';
$password = ''; // XAMPP's default MySQL password is blank

try {
    // PDO connects PHP to MySQL safely; utf8mb4 keeps emojis working
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}