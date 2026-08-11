<?php
include "db.php";

header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data["id"])) {
    echo json_encode([
        "success" => false,
        "message" => "No order ID received."
    ]);
    exit;
}

$id = intval($data["id"]);

// Get the order
$getOrder = $conn->prepare("SELECT * FROM orders WHERE id = ?");
$getOrder->bind_param("i", $id);
$getOrder->execute();

$result = $getOrder->get_result();

if ($result->num_rows == 0) {

    echo json_encode([
        "success" => false,
        "message" => "Order not found."
    ]);

    exit;
}

$order = $result->fetch_assoc();


// Insert into sales
$insert = $conn->prepare("
INSERT INTO sales
(
    order_number,
    customer_name,
    items,
    total
)
VALUES
(
    ?, ?, ?, ?
)
");

$insert->bind_param(
    "sssd",
    $order["order_number"],
    $order["customer_name"],
    $order["items"],
    $order["total"]
);

if (!$insert->execute()) {

    echo json_encode([
        "success" => false,
        "message" => $insert->error
    ]);

    exit;
}


// Delete order from Orders table
$delete = $conn->prepare("DELETE FROM orders WHERE id=?");
$delete->bind_param("i", $id);
$delete->execute();

echo json_encode([
    "success" => true
]);

$conn->close();
?>