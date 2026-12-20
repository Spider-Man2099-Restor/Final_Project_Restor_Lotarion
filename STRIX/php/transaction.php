<?php

declare(strict_types=1);

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

$payload = json_decode(file_get_contents('php://input'), true);
if (!is_array($payload)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid transaction request.']);
    exit;
}

$name = trim((string) ($payload['name'] ?? ''));
$email = trim((string) ($payload['email'] ?? ''));
$address = trim((string) ($payload['address'] ?? ''));
$items = $payload['items'] ?? [];

if ($name === '' || mb_strlen($name) > 80 || $address === '' || mb_strlen($address) > 180) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Enter your name and delivery address.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 120) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Enter a valid email address.']);
    exit;
}

if (!is_array($items) || count($items) === 0) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Your bag is empty.']);
    exit;
}

$catalog = [
    'strix-carbon-control' => ['name' => 'STRIX Carbon Control', 'price' => 953600],
    'strix-power-16' => ['name' => 'STRIX Power 16', 'price' => 1017600],
    'strix-all-court-14' => ['name' => 'STRIX All-Court 14', 'price' => 825600],
    'strix-blue-edge' => ['name' => 'STRIX Blue Edge', 'price' => 889600],
    'strix-gold-edge' => ['name' => 'STRIX Gold Edge', 'price' => 889600],
    'strix-red-edge' => ['name' => 'STRIX Red Edge', 'price' => 889600],
    'strix-elite-carbon' => ['name' => 'STRIX Elite Carbon', 'price' => 1145600],
    'strix-rally' => ['name' => 'STRIX Rally', 'price' => 633600],
    'strix-strike' => ['name' => 'STRIX Strike', 'price' => 889600],
    'strix-overgrip' => ['name' => 'STRIX Overgrip Set', 'price' => 102400],
    'strix-paddle-cover' => ['name' => 'STRIX Paddle Cover', 'price' => 153600],
];

$verifiedItems = [];
$subtotalCents = 0;

foreach ($items as $item) {
    if (!is_array($item)) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Invalid bag item.']);
        exit;
    }

    $productId = (string) ($item['productId'] ?? '');
    $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => 99],
    ]);
    $option = trim((string) ($item['option'] ?? ''));

    if (!isset($catalog[$productId]) || $quantity === false) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'An item in your bag is no longer available.']);
        exit;
    }

    $lineTotal = $catalog[$productId]['price'] * $quantity;
    $subtotalCents += $lineTotal;
    $verifiedItems[] = [
        'productId' => $productId,
        'name' => $catalog[$productId]['name'],
        'option' => $option !== '' ? $option : 'Standard',
        'quantity' => $quantity,
        'priceCents' => $catalog[$productId]['price'],
    ];
}

$shippingCents = $subtotalCents >= 480000 ? 0 : 38080;
$totalCents = $subtotalCents + $shippingCents;
$orderId = 'SX-' . strtoupper(substr(bin2hex(random_bytes(6)), 0, 8));
$order = [
    'id' => $orderId,
    'name' => $name,
    'email' => $email,
    'address' => $address,
    'items' => $verifiedItems,
    'subtotalCents' => $subtotalCents,
    'shippingCents' => $shippingCents,
    'totalCents' => $totalCents,
    'status' => 'New',
    'currency' => 'PHP',
    'createdAt' => gmdate('c'),
];

$dataDirectory = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data';
if (!is_dir($dataDirectory) && !mkdir($dataDirectory, 0775, true)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Could not prepare transaction storage.']);
    exit;
}

$ordersFile = $dataDirectory . DIRECTORY_SEPARATOR . 'orders.json';
$orders = [];
$existing = is_file($ordersFile) ? file_get_contents($ordersFile) : false;
if ($existing !== false && trim($existing) !== '') {
    $decoded = json_decode($existing, true);
    if (is_array($decoded)) {
        $orders = $decoded;
    }
}

foreach ($orders as &$storedOrder) {
    if (!is_array($storedOrder) || ($storedOrder['currency'] ?? null) === 'PHP') {
        continue;
    }

    foreach (['subtotalCents', 'shippingCents', 'totalCents'] as $amountKey) {
        if (isset($storedOrder[$amountKey]) && is_numeric($storedOrder[$amountKey])) {
            $storedOrder[$amountKey] = (int) round((float) $storedOrder[$amountKey] * 64);
        }
    }
    if (isset($storedOrder['items']) && is_array($storedOrder['items'])) {
        foreach ($storedOrder['items'] as &$storedItem) {
            if (is_array($storedItem) && isset($storedItem['priceCents']) && is_numeric($storedItem['priceCents'])) {
                $storedItem['priceCents'] = (int) round((float) $storedItem['priceCents'] * 64);
            }
        }
        unset($storedItem);
    }
    $storedOrder['currency'] = 'PHP';
}
unset($storedOrder);

array_unshift($orders, $order);
$encoded = json_encode($orders, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
if ($encoded === false || file_put_contents($ordersFile, $encoded . PHP_EOL, LOCK_EX) === false) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Could not save the order.']);
    exit;
}

echo json_encode([
    'success' => true,
    'orderId' => $orderId,
    'totalCents' => $totalCents,
]);
