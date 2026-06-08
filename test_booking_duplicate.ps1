$uri = "http://localhost:8080"

Write-Host "=== Testing Duplicate Booking ===" -ForegroundColor Green

# Login
$loginBody = @{ id = "cust1"; password = "cust123" } | ConvertTo-Json
$loginResp = Invoke-RestMethod -Uri "$uri/api/auth/login" -Method POST -Body $loginBody -ContentType 'application/json'
$token = $loginResp.token
$headers = @{ 'Authorization' = "Bearer $token" }

# Book C001 again
Write-Host "Trying to book C001 (which should be BOOKED now)..." -ForegroundColor Cyan
$bookingBody2 = @{ carId = "C001"; destination = "Mumbai to Delhi"; hours = 2 } | ConvertTo-Json

try {
    $bookingResp2 = Invoke-RestMethod -Uri "$uri/api/bookings" -Method POST -Body $bookingBody2 -Headers $headers -ContentType 'application/json' -ErrorAction Stop
    Write-Host "Response: " -ForegroundColor Yellow
    $bookingResp2 | ConvertTo-Json -Depth 3
} catch {
    Write-Host "ERROR (expected): $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails) {
        Write-Host "Response: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
    }
}

# Try booking a different car
Write-Host "`n=== Booking C002 (should succeed) ===" -ForegroundColor Green
$bookingBody3 = @{ carId = "C002"; destination = "Banglore to Hyderabad"; hours = 3 } | ConvertTo-Json

try {
    $bookingResp3 = Invoke-RestMethod -Uri "$uri/api/bookings" -Method POST -Body $bookingBody3 -Headers $headers -ContentType 'application/json' -ErrorAction Stop
    Write-Host "Success! Booking C002" -ForegroundColor Cyan
    $bookingResp3 | ConvertTo-Json -Depth 3
} catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

# Check all bookings
Write-Host "`n=== All Customer Bookings ===" -ForegroundColor Green
$bookingsResp = Invoke-RestMethod -Uri "$uri/api/bookings" -Method GET -Headers $headers -ContentType 'application/json'
Write-Host "Total bookings: $($bookingsResp.data.Count)" -ForegroundColor Cyan
$bookingsResp.data | ForEach-Object {
    Write-Host "  - Booking $($_.id): Car $($_.carId) ($($_.carName)), Status: $($_.status), $($_.hours)h for ₹$($_.totalPrice)" -ForegroundColor Yellow
}
