<?php
include "db.php";

$sql = "SELECT * FROM sales ORDER BY completed_at DESC";

$result = $conn->query($sql);

$sales = [];

while($row = $result->fetch_assoc()){

    $sales[] = $row;

}

header("Content-Type: application/json");

echo json_encode($sales);

$conn->close();
?>