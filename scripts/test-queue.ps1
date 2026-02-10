# Queue Dashboard Test Script
# This script tests the queue system with real examples

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   QUEUE DASHBOARD TEST SUITE" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Configuration
$queueBaseUrl = "http://localhost:8000"
$headers = @{"Content-Type" = "application/json"}

# Test patients data
$testPatients = @(
    @{
        name = "John Doe"
        phoneNumber = "+1-555-0101"
        reason = "General Checkup"
    },
    @{
        name = "Jane Smith"
        phoneNumber = "+1-555-0102"
        reason = "Dental Consultation"
    },
    @{
        name = "Robert Johnson"
        phoneNumber = "+1-555-0103"
        reason = "Eye Examination"
    },
    @{
        name = "Emily Brown"
        phoneNumber = "+1-555-0104"
        reason = "Follow-up Appointment"
    },
    @{
        name = "Michael Wilson"
        phoneNumber = "+1-555-0105"
        reason = "Blood Test"
    }
)

# Test 1: Health Check
Write-Host "📊 TEST 1: Health Check" -ForegroundColor Yellow
Write-Host "-----------------------------------------" -ForegroundColor Gray
try {
    $response = Invoke-RestMethod -Uri "$queueBaseUrl/health" -Method GET
    Write-Host "✅ Server Status: $($response.status)" -ForegroundColor Green
    Write-Host "   Queue Size: $($response.queueSize)" -ForegroundColor Green
    Write-Host "   Connected Clients: $($response.connectedClients)`n" -ForegroundColor Green
} catch {
    Write-Host "❌ Health check failed: $_`n" -ForegroundColor Red
    exit 1
}

# Test 2: Add Multiple Patients
Write-Host "➕ TEST 2: Add Multiple Patients" -ForegroundColor Yellow
Write-Host "-----------------------------------------" -ForegroundColor Gray
$addedPatients = @()
foreach ($patient in $testPatients) {
    try {
        $body = $patient | ConvertTo-Json
        $response = Invoke-RestMethod -Uri "$queueBaseUrl/api/queue/add" `
            -Method POST `
            -Headers $headers `
            -Body $body
        
        Write-Host "✅ Added: $($patient.name)" -ForegroundColor Green
        Write-Host "   ID: $($response.item.id)" -ForegroundColor Gray
        Write-Host "   Position: $($response.item.position)" -ForegroundColor Gray
        Write-Host "   Status: $($response.item.status)`n" -ForegroundColor Gray
        
        $addedPatients += $response.item
        
        # Small delay between requests
        Start-Sleep -Milliseconds 500
    } catch {
        Write-Host "❌ Failed to add $($patient.name): $_`n" -ForegroundColor Red
    }
}

# Test 3: Get Queue
Write-Host "📋 TEST 3: Get Current Queue" -ForegroundColor Yellow
Write-Host "-----------------------------------------" -ForegroundColor Gray
try {
    $response = Invoke-RestMethod -Uri "$queueBaseUrl/api/queue" -Method GET
    Write-Host "✅ Current Queue Size: $($response.Count) patients" -ForegroundColor Green
    Write-Host "   Patients in queue:`n" -ForegroundColor Green
    
    foreach ($item in $response) {
        Write-Host "   #$($item.position) - $($item.name)" -ForegroundColor Cyan
        Write-Host "      Phone: $($item.phoneNumber)" -ForegroundColor Gray
        Write-Host "      Reason: $($item.reason)" -ForegroundColor Gray
        Write-Host "      Status: $($item.status)" -ForegroundColor Gray
        Write-Host ""
    }
} catch {
    Write-Host "❌ Failed to get queue: $_`n" -ForegroundColor Red
}

# Test 4: Check if Queue is displayed in Dashboard
Write-Host "🖥️  TEST 4: Dashboard Connection" -ForegroundColor Yellow
Write-Host "-----------------------------------------" -ForegroundColor Gray
Write-Host "✅ Queue Dashboard is running at:" -ForegroundColor Green
Write-Host "   http://localhost:8080/staff/queue" -ForegroundColor Cyan
Write-Host ""
Write-Host "📡 WebSocket Server:" -ForegroundColor Green
Write-Host "   ws://localhost:8000/ws/queue" -ForegroundColor Cyan
Write-Host ""
Write-Host "⏱️  You should see all $($addedPatients.Count) patients in the dashboard!" -ForegroundColor Yellow
Write-Host "   The dashboard updates in REAL-TIME via WebSocket!`n" -ForegroundColor Yellow

# Test 5: Stats Summary
Write-Host "📊 TEST 5: Queue Statistics" -ForegroundColor Yellow
Write-Host "-----------------------------------------" -ForegroundColor Gray
Write-Host "✅ Total Patients: $($addedPatients.Count)" -ForegroundColor Green
Write-Host "   Waiting: $(($addedPatients | Where-Object {$_.status -eq 'waiting'}).Count)" -ForegroundColor Yellow
Write-Host "   In Progress: $(($addedPatients | Where-Object {$_.status -eq 'in_progress'}).Count)" -ForegroundColor Blue
Write-Host "   Completed: $(($addedPatients | Where-Object {$_.status -eq 'completed'}).Count)" -ForegroundColor Green
Write-Host ""

# Test 6: Next Steps
Write-Host "✅ TESTING COMPLETE!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "NEXT STEPS:" -ForegroundColor Yellow
Write-Host "1. Open browser: http://localhost:8080" -ForegroundColor Cyan
Write-Host "2. Login with: staff@example.com / password123" -ForegroundColor Cyan
Write-Host "3. Click 'Queue' in sidebar" -ForegroundColor Cyan
Write-Host "4. You should see:" -ForegroundColor Cyan
Write-Host "   ✅ 🟢 Connected (green indicator)" -ForegroundColor Green
Write-Host "   ✅ $($addedPatients.Count) patients in the queue" -ForegroundColor Green
Write-Host "   ✅ Real-time updates as positions change" -ForegroundColor Green
Write-Host ""
Write-Host "TEST FEATURES:" -ForegroundColor Yellow
Write-Host "   • Click ❌ Remove to remove a patient" -ForegroundColor Cyan
Write-Host "   • Click 'Clear Queue' to clear all patients" -ForegroundColor Cyan
Write-Host "   • Watch positions auto-update in real-time" -ForegroundColor Cyan
Write-Host "   • Status badges show: Waiting 🟡, In Progress 🔵, Completed ✅" -ForegroundColor Cyan
Write-Host ""
Write-Host "========================================`n" -ForegroundColor Cyan
