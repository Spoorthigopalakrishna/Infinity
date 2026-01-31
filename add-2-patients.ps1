# Add 2 patients to queue
Write-Host "`n📋 Adding patients to queue..." -ForegroundColor Cyan

# Patient 1
$patient1 = @{
    name = "Sarah Johnson"
    phoneNumber = "+1-555-0201"
    reason = "Eye Checkup"
} | ConvertTo-Json

Write-Host "Adding Patient 1: Sarah Johnson..." -ForegroundColor Yellow
try {
    Invoke-RestMethod -Uri "http://localhost:8000/api/queue/add" `
        -Method POST `
        -Headers @{"Content-Type"="application/json"} `
        -Body $patient1 | Out-Null
    Write-Host "✅ Sarah Johnson added" -ForegroundColor Green
} catch {
    Write-Host "❌ Error adding Sarah: $_" -ForegroundColor Red
}

Start-Sleep -Milliseconds 800

# Patient 2
$patient2 = @{
    name = "Mike Davis"
    phoneNumber = "+1-555-0202"
    reason = "Dental Consultation"
} | ConvertTo-Json

Write-Host "Adding Patient 2: Mike Davis..." -ForegroundColor Yellow
try {
    Invoke-RestMethod -Uri "http://localhost:8000/api/queue/add" `
        -Method POST `
        -Headers @{"Content-Type"="application/json"} `
        -Body $patient2 | Out-Null
    Write-Host "✅ Mike Davis added" -ForegroundColor Green
} catch {
    Write-Host "❌ Error adding Mike: $_" -ForegroundColor Red
}

Write-Host "`n✅ Queue populated with 2 patients!" -ForegroundColor Cyan
Write-Host "Check your browser at: http://localhost:8080/staff/queue`n" -ForegroundColor Cyan
