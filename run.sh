#!/bin/bash
echo ""
echo " ========================================"
echo "   DriveEase Car Rental - Web App"
echo " ========================================"
echo ""
echo " Compiling Java backend..."

mkdir -p out

javac -d out \
  src/com/carrental/model/*.java \
  src/com/carrental/repository/*.java \
  src/com/carrental/util/*.java \
  src/com/carrental/handler/*.java \
  src/com/carrental/server/*.java

if [ $? -ne 0 ]; then
  echo ""
  echo " [ERROR] Compilation failed. Make sure JDK 11+ is installed."
  exit 1
fi

echo " Compilation successful!"
echo ""
echo " Starting server on http://localhost:8080"
echo " Press Ctrl+C to stop"
echo ""

# Try to open browser
if command -v xdg-open &>/dev/null; then
  sleep 1 && xdg-open http://localhost:8080 &
elif command -v open &>/dev/null; then
  sleep 1 && open http://localhost:8080 &
fi

java -cp out com.carrental.server.Main
