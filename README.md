# Hotel Room Reservation & Housekeeping Management System

A full-stack hotel operations platform built with **Angular 17**, **Spring Boot 3.3.5 (Java 21)**, and **MySQL 8**. It synchronizes room inventory, guest profiles, room availability searches, reservation lifecycle workflows (confirm, check-in, check-out, cancel), and housekeeping dispatch.

---

## Project Team

| Student Name | USN |
| :--- | :--- |
| NIKHIL SUNEEL KARJAGI | `1BM25CD065` |
| SUMANTH A S | `1BM25CD111` |
| SAMARTH MUTHURAJ | `1BM25CD089` |
| SHIVANK ANANDKUMAR UKARANDE | `1BM25CD098` |

---

## Architecture & Repository Layout

```text
hotel-room-reservation-system/
├── database/
│   ├── schema.sql                  # Safe, non-destructive MySQL 8 DDL
│   ├── data.sql                    # Idempotent sample seed data
│   └── reset_fresh_install.sql     # Explicit destructive reset script (dev only)
├── docs/
│   └── diagrams/
│       ├── er_diagram.png
│       └── architecture_lifecycle_diagram.png
├── hotel-reservation-backend/      # Spring Boot 3.3.5 (Java 21) REST API
├── hotel-reservation-frontend/     # Angular 17 Standalone SPA
├── Hotel_Reservation_System.postman_collection.json
├── README.md
└── SUBMISSION_REPORT.md
```

---

## Setup & Execution Guide

### 1. Database Setup (MySQL 8)

1. Open **MySQL Workbench** (or your MySQL Command Line Client) and connect to your local MySQL 8 server (`localhost:3306`).
2. Open the file `database/schema.sql` and execute the entire script to create the `hotel_reservation_db` database and all 5 tables (`room_types`, `rooms`, `guests`, `reservations`, `housekeeping_tasks`).
3. Open the file `database/data.sql` and execute it to load the initial sample rooms, room types, guests, reservations, and housekeeping tasks.
4. *(Alternative Terminal Method)* You can also run both files from your terminal inside the project root folder:
   ```bash
   mysql -u root -p < database/schema.sql
   mysql -u root -p < database/data.sql
   ```
5. *(Optional Clean Reset)* If you ever want to wipe all tables and start fresh during local testing, run `database/reset_fresh_install.sql` first, then run `database/schema.sql` and `database/data.sql` again.

---

### 2. Backend Setup (Spring Boot 3.3.5 / Java 21)

1. Ensure **JDK 21** and **Maven 3.9+** are installed (`java -version` and `mvn -version`).
2. Open a terminal inside the `hotel-reservation-backend` directory.
3. Set your MySQL credentials as environment variables so secrets are never hardcoded:
   * **Windows PowerShell:**
     ```powershell
     $env:DB_USERNAME="root"
     $env:DB_PASSWORD="your_mysql_password"
     ```
   * **Linux / macOS:**
     ```bash
     export DB_USERNAME="root"
     export DB_PASSWORD="your_mysql_password"
     ```
4. Run unit tests to verify business rules:
   ```bash
   mvn clean test
   ```
5. Start the Spring Boot REST API server:
   ```bash
   mvn spring-boot:run
   ```
6. Verify the backend is live on `http://localhost:8080/api/reservations/dashboard-summary`.
7. If the above fails due to database authentication or environment variable issues, open `hotel-reservation-backend/src/main/resources/application.properties` and update `spring.datasource.username` and `spring.datasource.password` directly with your local MySQL username and password before running `mvn spring-boot:run` again (remember not to commit your password to GitHub).

---

### 3. Frontend Setup (Angular 17)

1. Open a terminal and navigate to the `hotel-reservation-frontend` folder:
   ```bash
   cd "C:\Users\user_name\Downloads\hotel-room-reservation-system\hotel-reservation-frontend"
   ```
   *(If your `hotel-reservation-frontend` location is somewhere else on your system, paste that folder location instead.)*
2. Install all required npm packages:
   ```bash
   npm install
   ```
3. Start the Angular development server:
   ```bash
   npm start
   ```
4. Or build and launch the application automatically in your browser:
   ```bash
   ng serve --open
   ```
5. Open `http://localhost:4200` in your browser if it does not open automatically.

---

## Core Business Rules & Workflows

* **Date-Overlap Prevention:** A room cannot be double-booked for overlapping `[checkInDate, checkOutDate)` windows across active (`CONFIRMED` or `CHECKED_IN`) reservations.
* **Automatic Billing:** `totalAmount` is computed server-side as `roomType.baseRate * nights`.
* **Check-In Synchronization:** `PUT /api/reservations/{id}/check-in` validates that `checkInDate <= today < checkOutDate`, sets `bookingStatus = CHECKED_IN`, and transitions the room to `OCCUPIED`.
* **Check-Out & Housekeeping Automation:** `PUT /api/reservations/{id}/check-out` transitions the reservation to `CHECKED_OUT`, marks the room `CLEANING`, and automatically creates a `PENDING` `CHECKOUT_CLEANING` housekeeping task.
* **Housekeeping Completion & Room Readiness:** `PUT /api/housekeeping-tasks/{id}/complete` marks the task `COMPLETED` and transitions the room back to `AVAILABLE` once all open housekeeping tasks for that room are finished.

---

## API Testing with Postman

Import `Hotel_Reservation_System.postman_collection.json` into Postman to test all 28 endpoints across Room Types, Rooms, Guests, Reservations, and Housekeeping Tasks.