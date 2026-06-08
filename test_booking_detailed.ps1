$uri = "http://localhost:8080"

# Test 1: Login as customer
Write-Host "=== Step 1: Login as customer ===" -ForegroundColor Green
$loginBody = @{ id = "cust1"; password = "cust123" } | ConvertTo-Json
$loginResp = Invoke-RestMethod -Uri "$uri/api/auth/login" -Method POST -Body $loginBody -ContentType 'application/json'
$token = $loginResp.token
Write-Host "Login Status: $($loginResp.success)" -ForegroundColor Cyan
Write-Host "Token: $token`n" -ForegroundColor Yellow

# Test 2: Get available cars
Write-Host "=== Step 2: Get available cars ===" -ForegroundColor Green
$headers = @{ 'Authorization' = "Bearer $token" }
$carsResp = Invoke-RestMethod -Uri "$uri/api/cars?available=true" -Method GET -Headers $headers -ContentType 'application/json'
Write-Host "Response:" -ForegroundColor Cyan
$carsResp | ConvertTo-Json -Depth 3

$cars = $carsResp.data
if ($cars -and $cars.Count -gt 0) {
    $car = if ($cars -is [array]) { $cars[0] } else { $cars }
    $carId = $car.id
    $pricePerHour = $car.pricePerHour
    Write-Host "First car ID: $carId, Price: $pricePerHour`n" -ForegroundColor Yellow
    
    # Test 3: Check car status before booking
    Write-Host "=== Step 3: Check car status before booking ===" -ForegroundColor Green
    $carCheckResp = Invoke-RestMethod -Uri "$uri/api/cars?available=true" -Method GET -Headers $headers -ContentType 'application/json'
    $carCheck = $carCheckResp.data | Where-Object { $_.id -eq $carId }
    Write-Host "Car status before booking: $($carCheck.status)`n" -ForegroundColor Cyan
    
    # Test 4: Create booking
    Write-Host "=== Step 4: Create booking ===" -ForegroundColor Green
    $bookingBody = @{ carId = $carId; destination = "Pune to Mumbai"; hours = 4 } | ConvertTo-Json
    Write-Host "Booking request: $bookingBody`n" -ForegroundColor Cyan
    
    try {
        $bookingResp = Invoke-RestMethod -Uri "$uri/api/bookings" -Method POST -Body $bookingBody -Headers $headers -ContentType 'application/json' -ErrorAction Stop
        Write-Host "Booking Response:" -ForegroundColor Cyan
        $bookingResp | ConvertTo-Json -Depth 3
    } catch {
        Write-Host "ERROR in booking: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "Response: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
    
    # Test 5: Check car status after booking
    Write-Host "`n=== Step 5: Check car status after booking ===" -ForegroundColor Green
    $carAfterResp = Invoke-RestMethod -Uri "$uri/api/cars?available=true" -Method GET -Headers $headers -ContentType 'application/json'
    $carAfter = $carAfterResp.data | Where-Object { $_.id -eq $carId }
    Write-Host "Car status after booking: $($carAfter.status)`n" -ForegroundColor Cyan
    
    # Test 6: Get all bookings
    Write-Host "=== Step 6: Get all bookings ===" -ForegroundColor Green
    $bookingsResp = Invoke-RestMethod -Uri "$uri/api/bookings" -Method GET -Headers $headers -ContentType 'application/json'
    Write-Host "Bookings Response:" -ForegroundColor Cyan
    $bookingsResp | ConvertTo-Json -Depth 3
} else {
    Write-Host "No cars available!" -ForegroundColor Red
}
