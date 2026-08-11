<?php
include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$order_number = $data["order_number"];
$customer_name = $data["customer_name"];
$messenger_link = $data["messenger_link"];
$items = $data["items"];
$total = $data["total"];
$special_request = $data["special_request"];
$status = "Pending";

$sql = "INSERT INTO orders
(order_number, customer_name, messenger_link, items, total, special_request, status)
VALUES (?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param(
    "ssssdss",
    $order_number,
    $customer_name,
    $messenger_link,
    $items,
    $total,
    $special_request,
    $status
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Order added successfully."
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => $conn->error
    ]);
}

$stmt->close();
$conn->close();
?>