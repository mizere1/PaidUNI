<?php
// payment_callback.php

// Read raw POST data from Malipo
$data = file_get_contents("php://input");
file_put_contents("callback_log.txt", date("Y-m-d H:i:s") . " - " . $data . PHP_EOL, FILE_APPEND);

// Decode JSON
$paymentInfo = json_decode($data, true);

if ($paymentInfo && isset($paymentInfo['status'])) {
    if ($paymentInfo['status'] == "SUCCESS") {
        // Update your database here
        file_put_contents("callback_log.txt", "Payment successful for Transaction ID: " . $paymentInfo['merchantTrxId'] . PHP_EOL, FILE_APPEND);
    } else {
        file_put_contents("callback_log.txt", "Payment failed: " . $paymentInfo['status'] . PHP_EOL, FILE_APPEND);
    }
}

echo json_encode(["message" => "Callback received"]);
