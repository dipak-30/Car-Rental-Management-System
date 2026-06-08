@echo off
echo.
echo  ========================================
echo    DriveEase Car Rental - Web App
echo  ========================================
echo.
echo  Compiling Java backend...

if not exist "out" mkdir out

javac -d out ^
  src\com\carrental\model\*.java ^
  src\com\carrental\repository\*.java ^
  src\com\carrental\util\*.java ^
  src\com\carrental\handler\*.java ^
  src\com\carrental\server\*.java

if %errorlevel% neq 0 (
  echo.
  echo  [ERROR] Compilation failed. Make sure JDK 11+ is installed.
  pause
  exit /b 1
)

echo  Compilation successful!
echo.
echo  Starting server on http://localhost:8080
echo  Opening browser...
echo.

start "" http://localhost:8080
java -cp out com.carrental.server.Main

pause
