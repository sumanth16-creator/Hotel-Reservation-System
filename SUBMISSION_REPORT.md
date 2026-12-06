# Technical Submission Report
## Hotel Room Reservation & Housekeeping Management System

---

## Submitted By

| Student Name | USN |
| :--- | :--- |
| NIKHIL SUNEEL KARJAGI | `1BM25CD065` |
| SUMANTH A S | `1BM25CD111` |
| SAMARTH MUTHURAJ | `1BM25CD089` |
| SHIVANK ANANDKUMAR UKARANDE | `1BM25CD098` |

---

## 1. Executive Summary

The **Hotel Room Reservation & Housekeeping Management System** is a full-stack web application designed to streamline front-desk operations, room inventory control, guest management, reservation lifecycles, and housekeeping dispatch. Built using **Angular 17**, **Spring Boot 3.3.5 (Java 21)**, and **MySQL 8**, the platform enforces strict transactional consistency across room occupancy and cleaning states while eliminating double-bookings.

---

## 2. System Architecture

The application follows a four-tier architecture with clear separation of concerns:

1. **Presentation Tier (Angular 17 Standalone SPA — Port 4200):**
   * Modular standalone components for Dashboard KPIs, Room Types, Rooms, Guests, Reservations, and Housekeeping Tasks.
   * Reactive forms with client-side validation, status badges, confirmation dialogs, and typed HTTP services.
2. **REST API & Validation Tier (Spring Boot Controllers — Port 8080):**
   * Exposes RESTful JSON endpoints under `/api/**` with Cross-Origin Resource Sharing (`CORS`) configured for `http://localhost:4200`.
   * Applies Jakarta Bean Validation (`@Valid`) and centralized error handling via `GlobalExceptionHandler` (`400 Bad Request`, `404 Not Found`, `409 Conflict`).
3. **Business Service Tier (`@Service` & `@Transactional`):**
   * Encapsulates date-overlap detection, night-based billing calculation, check-in date-window enforcement, automated post-checkout housekeeping generation, and room readiness synchronization.
4. **Persistence Tier (Spring Data JPA / Hibernate 6 + MySQL 8):**
   * Maps five normalized relational entities (`room_types`, `rooms`, `guests`, `reservations`, `housekeeping_tasks`) with InnoDB foreign-key referential integrity.

*(Refer to `docs/diagrams/architecture_lifecycle_diagram.png` for the visual architecture and state-transition diagram.)*

---

## 3. Database Design (3NF Relational Schema)

The MySQL 8 database (`hotel_reservation_db`) consists of five normalized tables:

* **`room_types`**: Stores room categories (`Standard Single`, `Deluxe Double`, `Executive Suite`), nightly `base_rate`, and `max_occupancy`.
* **`rooms`**: Tracks physical room numbers, floor levels, foreign key to `room_types`, operational `room_status` (`AVAILABLE`, `OCCUPIED`, `CLEANING`, `OUT_OF_SERVICE`), and `active` flag.
* **`guests`**: Stores unique `guest_code`, `full_name`, unique `phone`, unique `email`, `address`, `identity_type`, and `identity_reference`.
* **`reservations`**: Links `guests` and `rooms` with `check_in_date`, `check_out_date`, `guest_count`, `booking_status` (`CONFIRMED`, `CHECKED_IN`, `CHECKED_OUT`, `CANCELLED`), and computed `total_amount`.
* **`housekeeping_tasks`**: Tracks room cleaning assignments (`room_id`), optional `reservation_id` link, `task_date`, `task_type`, `assigned_to`, `task_status` (`PENDING`, `IN_PROGRESS`, `COMPLETED`), and `remarks`.

*(Refer to `docs/diagrams/er_diagram.png` for the complete Entity-Relationship Diagram.)*

---

## 4. Key Functional Workflows & Validations

1. **Availability Search & Overlap Prevention:**
   * Queries rooms that are `active = true`, not `OUT_OF_SERVICE`, and have zero `CONFIRMED` or `CHECKED_IN` reservations overlapping `[fromDate, toDate)`.
   * Allows future reservations on currently occupied rooms as long as date ranges do not overlap.
2. **Reservation Creation & Automated Billing:**
   * Validates `checkOutDate > checkInDate`, non-past `checkInDate`, and `1 <= guestCount <= maxOccupancy`.
   * Automatically computes `totalAmount = baseRate * nights`.
3. **Front-Desk Check-In & Check-Out:**
   * **Check-In:** Verifies `bookingStatus == CONFIRMED`, `checkInDate <= today < checkOutDate`, and `roomStatus == AVAILABLE`. Transitions reservation to `CHECKED_IN` and room to `OCCUPIED`.
   * **Check-Out:** Verifies `bookingStatus == CHECKED_IN`. Transitions reservation to `CHECKED_OUT`, updates room to `CLEANING`, and automatically creates a `PENDING` `CHECKOUT_CLEANING` task.
4. **Housekeeping Lifecycle & Room Release:**
   * Blocks scheduling or modifying housekeeping tasks while a room is `OCCUPIED`.
   * Supports starting tasks (`PENDING` to `IN_PROGRESS`) and completing tasks (`COMPLETED`).
   * Automatically releases a `CLEANING` room back to `AVAILABLE` only when zero uncompleted tasks remain for that room.

---

## 5. REST API Summary

| Resource | Base Endpoint | Supported Operations |
| :--- | :--- | :--- |
| **Room Types** | `/api/room-types` | `GET`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` |
| **Rooms** | `/api/rooms` | `GET`, `GET /{id}`, `GET /availability`, `POST`, `PUT /{id}`, `PUT /{id}/status`, `DELETE /{id}` |
| **Guests** | `/api/guests` | `GET` (`?search=`), `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` |
| **Reservations** | `/api/reservations` | `GET`, `GET /{id}`, `GET /guest/{guestId}`, `GET /room/{roomId}`, `GET /dashboard-summary`, `POST`, `PUT /{id}`, `PUT /{id}/check-in`, `PUT /{id}/check-out`, `PUT /{id}/cancel`, `DELETE /{id}` |
| **Housekeeping** | `/api/housekeeping-tasks` | `GET` (`?roomId=&status=`), `GET /{id}`, `POST`, `PUT /{id}`, `PUT /{id}/start`, `PUT /{id}/complete`, `DELETE /{id}` |

---

## 6. Verification & Quality Assurance

* **Automated Unit Testing:** JUnit 5 and Mockito test suites (`ReservationServiceTest` and `HousekeepingTaskServiceTest`) verify overlap rejection, check-in date-window enforcement, check-out housekeeping automation, occupied-room protection, and multi-task room readiness synchronization.
* **API Verification:** All 28 REST endpoints are documented and verifiable via `Hotel_Reservation_System.postman_collection.json`.