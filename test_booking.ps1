$uri = "http://localhost:8080"

# Test 1: Login as customer
Write-Host "=== Test 1: Login as customer ==="
$loginBody = @{
    id = "cust1"
    password = "cust123"
} | ConvertTo-Json

$loginResp = Invoke-RestMethod -Uri "$uri/api/auth/login" -Method POST -Body $loginBody -ContentType 'application/json'
Write-Host "Login Response:"
$loginResp | ConvertTo-Json

if ($loginResp.data -and $loginResp.data.token) {
    $token = $loginResp.data.token
    Write-Host "`nToken received: $token"
    
    # Test 2: Get available cars
    Write-Host "`n=== Test 2: Get available cars ==="
    $headers = @{ 'Authorization' = "Bearer $token" }
    $carsResp = Invoke-RestMethod -Uri "$uri/api/cars?available=true" -Method GET -Headers $headers -ContentType 'application/json'
    Write-Host "Available cars:"
    $carsResp | ConvertTo-Json
    
    if ($carsResp.data -and $carsResp.data.data -and $carsResp.data.data.Count -gt 0) {
        $car = $carsResp.data.data[0]
        $carId = $car.id
        Write-Host "`nFirst car ID: $carId"
        
        # Test 3: Create booking
        Write-Host "`n=== Test 3: Create booking ==="
        $bookingBody = @{
            carId = $carId
            destination = "Pune to Mumbai"
            hours = 4
        } | ConvertTo-Json
        
        Write-Host "Booking request body: $bookingBody"
        $bookingResp = Invoke-RestMethod -Uri "$uri/api/bookings" -Method POST -Body $bookingBody -Headers $headers -ContentType 'application/json'
        Write-Host "Booking Response:"
        $bookingResp | ConvertTo-Json
    }
}
