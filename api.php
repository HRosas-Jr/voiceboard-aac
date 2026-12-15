<?php
header('Content-Type: application/json; charset=utf-8');
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];

// 1. GET: Fetch all AAC buttons from the database
if ($method === 'GET') {
    $stmt = $pdo->query('SELECT id, label, spoken_text, category, emoji, color FROM buttons ORDER BY id ASC');
    echo json_encode($stmt->fetchAll());
    exit;
}

// 2. POST: Add a new button OR delete an existing button
if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!is_array($data)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON input.']);
        exit;
    }

    $action = $data['action'] ?? 'create';

    // Delete a button by ID
    if ($action === 'delete') {
        $id = isset($data['id']) ? (int)$data['id'] : 0;
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(['error' => 'Valid button ID is required.']);
            exit;
        }

        $stmt = $pdo->prepare('DELETE FROM buttons WHERE id = ?');
        $stmt->execute([$id]);
        echo json_encode(['success' => true, 'deleted_id' => $id]);
        exit;
    }

    // Create a new button
    $label = trim($data['label'] ?? '');
    $spokenText = trim($data['spoken_text'] ?? '');
    $category = trim($data['category'] ?? 'Custom');
    $emoji = trim($data['emoji'] ?? '💬');
    $color = trim($data['color'] ?? '#3b82f6');

    if ($label === '') {
        http_response_code(400);
        echo json_encode(['error' => 'Button word (label) is required.']);
        exit;
    }

    // If spoken text is left blank, speak the label itself
    if ($spokenText === '') {
        $spokenText = $label;
    }
    if ($emoji === '') {
        $emoji = '💬';
    }

    $stmt = $pdo->prepare(
        'INSERT INTO buttons (label, spoken_text, category, emoji, color) VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([$label, $spokenText, $category, $emoji, $color]);

    $newId = (int)$pdo->lastInsertId();
    http_response_code(201);
    echo json_encode([
        'id' => $newId,
        'label' => $label,
        'spoken_text' => $spokenText,
        'category' => $category,
        'emoji' => $emoji,
        'color' => $color,
    ]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed.']);