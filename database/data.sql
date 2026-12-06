-- Idempotent sample seed data for hotel_reservation_db.
-- Run database/schema.sql before executing this script.

USE hotel_reservation_db;

INSERT IGNORE INTO room_types (room_type_id, type_name, description, base_rate, max_occupancy) VALUES
(1, 'Standard Single', 'Compact air-conditioned room with single bed and work desk', 2500.00, 1),
(2, 'Deluxe Double', 'Spacious room with queen bed, city view, and complimentary Wi-Fi', 4200.00, 2),
(3, 'Executive Suite', 'Luxury suite with king bed, living area, and balcony', 7500.00, 4);

INSERT IGNORE INTO rooms (room_id, room_number, floor, room_type_id, room_status, active) VALUES
(1, '101', 1, 1, 'AVAILABLE', TRUE),
(2, '102', 1, 1, 'CLEANING', TRUE),
(3, '201', 2, 2, 'OCCUPIED', TRUE),
(4, '202', 2, 2, 'AVAILABLE', TRUE),
(5, '301', 3, 3, 'AVAILABLE', TRUE),
(6, '302', 3, 3, 'OUT_OF_SERVICE', FALSE);

INSERT IGNORE INTO guests (guest_id, guest_code, full_name, phone, email, address, identity_type, identity_reference) VALUES
(1, 'GST-1001', 'Aarav Sharma', '9876543210', 'aarav.sharma@example.com', 'Indiranagar, Bengaluru', 'Aadhaar', '4512-8890-1122'),
(2, 'GST-1002', 'Priya Nair', '9845012345', 'priya.nair@example.com', 'Kochi, Kerala', 'Passport', 'Z5489201'),
(3, 'GST-1003', 'Rohan Kulkarni', '9900112233', 'rohan.k@example.com', 'Pune, Maharashtra', 'Driving License', 'MH12-20210045678');

INSERT IGNORE INTO reservations (reservation_id, reservation_number, guest_id, room_id, check_in_date, check_out_date, guest_count, booking_status, total_amount) VALUES
(1, 'RES-2026-1001', 1, 3, '2026-12-02', '2026-12-05', 2, 'CHECKED_IN', 12600.00),
(2, 'RES-2026-1002', 2, 4, '2026-12-10', '2026-12-13', 2, 'CONFIRMED', 12600.00),
(3, 'RES-2026-1003', 3, 2, '2026-11-29', '2026-12-02', 1, 'CHECKED_OUT', 7500.00);

INSERT IGNORE INTO housekeeping_tasks (task_id, room_id, reservation_id, task_date, task_type, assigned_to, task_status, remarks) VALUES
(1, 2, 3, '2026-12-02', 'CHECKOUT_CLEANING', 'Kavitha M', 'PENDING', 'Post check-out sanitization and linen change'),
(2, 5, NULL, '2026-12-03', 'ROUTINE_CLEANING', 'Suresh K', 'COMPLETED', 'Routine inspection completed');