$uri = "http://localhost:8000/api/queue/add"
$headers = @{"Content-Type" = "application/json"}
$body = @{
    name = "John Doe"
    phoneNumber = "+1234567890"
    reason = "General Checkup"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri $uri -Method POST -Headers $headers -Body $body -UseBasicParsing
    Write-Host "✅ Patient added successfully!" -ForegroundColor Green
    Write-Host $response.Content
} catch {
    Write-Host "❌ Error: $_" -ForegroundColor Red
}
