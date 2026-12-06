-- ============================================================================
-- WARNING: DESTRUCTIVE FRESH-INSTALL SCRIPT
-- Executing this script will PERMANENTLY DROP all existing tables and data in
-- `hotel_reservation_db`. Run ONLY when intentionally re-initializing a local
-- development or evaluation database from scratch.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS hotel_reservation_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hotel_reservation_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS housekeeping_tasks;
DROP TABLE IF EXISTS reservations;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS guests;
DROP TABLE IF EXISTS room_types;
SET FOREIGN_KEY_CHECKS = 1;

-- After running this reset script, run database/schema.sql and database/data.sql.