# DriveEase — Car Rental Management System (Web)
> Java HTTP Server Backend + HTML/CSS/JS Frontend  
> No frameworks, no Spring Boot, no Node.js — pure Java + vanilla JS

---

## Requirements
- **Java JDK 11 or above** — https://www.oracle.com/java/technologies/downloads/
- Any modern browser (Chrome, Firefox, Edge)
- No database, no extra libraries — everything runs out of the box

---

## Project Structure

```
CarRentalWeb/
├── src/com/carrental/
│   ├── model/
│   │   ├── User.java
│   │   ├── Car.java
│   │   └── Booking.java
│   ├── repository/
│   │   ├── UserRepository.java
│   │   ├── CarRepository.java
│   │   └── BookingRepository.java
│   ├── util/
│   │   ├── JsonUtil.java
│   │   └── SessionManager.java
│   ├── handler/
│   │   ├── BaseHandler.java
│   │   ├── AuthHandler.java
│   │   ├── CarHandler.java
│   │   ├── BookingHandler.java
│   │   └── StaticFileHandler.java
│   └── server/
│       └── Main.java
│
├── frontend/
│   ├── index.html          ← Single Page App shell
│   ├── css/
│   │   └── style.css       ← Full design system
│   └── js/
│       ├── api.js          ← All fetch() calls to Java API
│       ├── app.js          ← Auth, routing, modal, toast
│       ├── admin.js        ← Admin pages (dashboard, fleet, bookings, revenue)
│       └── customer.js     ← Customer pages (browse, book, extend, cancel)
│
├── run.bat                 ← Windows: compile + run
├── run.sh                  ← Linux/Mac: compile + run
└── README.md
```

---

## How to Run

### Windows
```
Double-click run.bat
```
Browser opens automatically at http://localhost:8080

### Linux / macOS
```bash
chmod +x run.sh
./run.sh
```

### Manual (any OS)
```bash
mkdir out

javac -d out \
  src/com/carrental/model/*.java \
  src/com/carrental/repository/*.java \
  src/com/carrental/util/*.java \
  src/com/carrental/handler/*.java \
  src/com/carrental/server/*.java

java -cp out com.carrental.server.Main
```

Then open: **http://localhost:8080**

---

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Login (admin or customer) |
| POST | /api/auth/register | Register new customer |
| POST | /api/auth/logout | Logout |
| GET  | /api/cars | List all cars |
| GET  | /api/cars?adminId=admin1 | Cars for a specific admin |
| GET  | /api/cars?available=true | Available cars only |
| POST | /api/cars | Add car (admin only) |
| PUT  | /api/cars/{id} | Update car (admin only) |
| DELETE | /api/cars/{id} | Delete car (admin only) |
| GET  | /api/bookings | My bookings (role-aware) |
| POST | /api/bookings | Create booking |
| PUT  | /api/bookings/{id}/cancel | Cancel booking |
| PUT  | /api/bookings/{id}/complete | Complete booking (admin) |
| PUT  | /api/bookings/{id}/extend | Extend rental hours |
| PUT  | /api/bookings/{id}/destination | Update destination |

---

## Demo Accounts

### Admin Accounts (3 different shops)
| ID     | Password | Shop Name |
|--------|----------|-----------|
| admin1 | admin123 | Rajesh Motors |
| admin2 | admin123 | Suresh Car Rentals |
| admin3 | admin123 | Anita Drives |

### Customer Accounts
| ID    | Password |
|-------|----------|
| cust1 | cust123  |
| cust2 | cust123  |

New customers can register directly from the login page.

---

## Features

### Admin Panel
- Dashboard with stats (fleet size, available, booked, revenue)
- Manage fleet — add / edit / remove cars
- Update car status (Available / Booked / Maintenance)
- View all bookings for your shop's fleet
- Mark bookings as completed
- Revenue report with breakdown

### Customer Portal
- Browse all available cars from all shops
- Book a car — set destination + duration with live price preview
- View all personal bookings
- Extend rental duration (shows new total before confirming)
- Update trip destination
- Cancel active booking

---

## Technical Notes
- Java's built-in `com.sun.net.httpserver.HttpServer` — no external JAR needed
- Token-based session management (UUID tokens, in-memory map)
- Single Page Application (SPA) — one `index.html`, all routing in JS
- Data is in-memory — resets on server restart (no database needed for demo)
- To add persistence: swap repositories for file I/O or JDBC + SQLite
