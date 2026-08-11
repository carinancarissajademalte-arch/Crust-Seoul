<?php

include "db.php";

$sql = "SELECT * FROM orders ORDER BY created_at DESC";
$result = $conn->query($sql);

$orders = [];

while ($row = $result->fetch_assoc()) {

  $orders[] = [

    "id" => $row["id"],
    "order_number" => $row["order_number"],
    "created_at" => $row["created_at"],
    "customer_name" => $row["customer_name"],
    "messenger_link" => $row["messenger_link"],
    "special_request" => $row["special_request"],
    "items" => $row["items"],
    "total" => (float)$row["total"],
    "status" => $row["status"]

];
}

header("Content-Type: application/json");
echo json_encode($orders);

$conn->close();

?>