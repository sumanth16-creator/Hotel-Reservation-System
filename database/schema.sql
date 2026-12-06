-- Safe, non-destructive MySQL 8 schema script for Hotel Room Reservation & Housekeeping System.
-- Uses CREATE DATABASE IF NOT EXISTS and CREATE TABLE IF NOT EXISTS so existing data is never dropped.
-- For a destructive fresh-install reset on a local dev database, see database/reset_fresh_install.sql.

CREATE DATABASE IF NOT EXISTS hotel_reservation_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hotel_reservation_db;

CREATE TABLE IF NOT EXISTS room_types (
    room_type_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    type_name VARCHAR(80) NOT NULL UNIQUE,
    description VARCHAR(255),
    base_rate DECIMAL(10, 2) NOT NULL,
    max_occupancy INT NOT NULL,
    CONSTRAINT chk_base_rate CHECK (base_rate > 0),
    CONSTRAINT chk_max_occupancy CHECK (max_occupancy >= 1)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rooms (
    room_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(20) NOT NULL UNIQUE,
    floor INT NOT NULL,
    room_type_id BIGINT NOT NULL,
    room_status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_room_room_type FOREIGN KEY (room_type_id)
        REFERENCES room_types(room_type_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_room_floor CHECK (floor >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS guests (
    guest_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    guest_code VARCHAR(30) NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(25) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    address VARCHAR(255),
    identity_type VARCHAR(50) NOT NULL,
    identity_reference VARCHAR(80) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reservations (
    reservation_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reservation_number VARCHAR(40) NOT NULL UNIQUE,
    guest_id BIGINT NOT NULL,
    room_id BIGINT NOT NULL,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    guest_count INT NOT NULL,
    booking_status VARCHAR(30) NOT NULL DEFAULT 'CONFIRMED',
    total_amount DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_reservation_guest FOREIGN KEY (guest_id)
        REFERENCES guests(guest_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_reservation_room FOREIGN KEY (room_id)
        REFERENCES rooms(room_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_guest_count CHECK (guest_count >= 1),
    CONSTRAINT chk_reservation_dates CHECK (check_out_date > check_in_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS housekeeping_tasks (
    task_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    room_id BIGINT NOT NULL,
    reservation_id BIGINT NULL,
    task_date DATE NOT NULL,
    task_type VARCHAR(50) NOT NULL,
    assigned_to VARCHAR(100) NOT NULL,
    task_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    remarks VARCHAR(255),
    CONSTRAINT fk_task_room FOREIGN KEY (room_id)
        REFERENCES rooms(room_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_task_reservation FOREIGN KEY (reservation_id)
        REFERENCES reservations(reservation_id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;