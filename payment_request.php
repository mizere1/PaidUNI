<?php
// payment_request.php

// Your API credentials
$apiKey = "d7372c3d80d565f102cfa2731cd8fc1b";
$appId  = "456475567";

// Get POST data
$customerPhone = $_POST['customerPhone'] ?? '';
$amount        = $_POST['amount'] ?? '';
$bankId        = $_POST['bankId'] ?? 1; 
$merchantTrxId = uniqid("TRX");

// Prepare API request
$url = "https://mobipay.cash/api/v1/paymentrequest";
$data = [
    "merchantTrxId" => $merchantTrxId,
    "customerPhone" => $customerPhone,
    "bankId"        => intval($bankId),
    "amount"        => floatval($amount)
];

// Send request
$ch = curl_init($url);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "x-api-key: $apiKey",
    "x-app-id: $appId",
    "Content-Type: application/json"
]);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);

if (curl_errno($ch)) {
    echo json_encode(["error" => curl_error($ch)]);
} else {
    echo $response;
}
curl_close($ch);
