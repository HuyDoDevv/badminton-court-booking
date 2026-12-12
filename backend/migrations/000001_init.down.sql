-- Rollback Migration 000001: Xóa toàn bộ 22 bảng theo thứ tự phụ thuộc ngược

ALTER TABLE IF EXISTS court_slots DROP CONSTRAINT IF EXISTS fk_court_slots_current_detail;

DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS refund_transactions;
DROP TABLE IF EXISTS refund_items;
DROP TABLE IF EXISTS refund_requests;
DROP TABLE IF EXISTS payment_reconciliations;
DROP TABLE IF EXISTS payment_transactions;
DROP TABLE IF EXISTS payment_submissions;
DROP TABLE IF EXISTS booking_details;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS court_slots;
DROP TABLE IF EXISTS incidents;
DROP TABLE IF EXISTS maintenance_schedules;
DROP TABLE IF EXISTS price_rules;
DROP TABLE IF EXISTS time_slots;
DROP TABLE IF EXISTS courts;
DROP TABLE IF EXISTS system_settings;
DROP TABLE IF EXISTS operating_hours;
DROP TABLE IF EXISTS user_sessions;
DROP TABLE IF EXISTS password_reset_tokens;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS roles;
