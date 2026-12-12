# 04. CƠ SỞ DỮ LIỆU (22 BẢNG), DỮ LIỆU SEED & KIỂM THỬ DB

## 1. File SQL Migration chính thức (chạy trực tiếp trên PostgreSQL 17)
* Up migration: `backend/migrations/000001_init.up.sql`
* Down migration: `backend/migrations/000001_init.down.sql`
* Sơ đồ trực quan: `docs/diagrams/ERD_dat_san_cau_long_v1.6_clean.drawio`

## 2. Danh mục 22 bảng theo 6 nhóm nghiệp vụ
1. **Tài khoản & Bảo mật:** `roles`, `users`, `password_reset_tokens`, `user_sessions`.
2. **Cấu hình, Sân, Giá & Vận hành:** `operating_hours`, `system_settings`, `courts`, `time_slots`, `price_rules`, `maintenance_schedules`, `incidents`.
3. **Đặt sân & Chống trùng lịch:** `court_slots`, `bookings`, `booking_details`.
4. **Thanh toán & Đối soát (Backend):** `payment_submissions`, `payment_transactions`, `payment_reconciliations`.
5. **Hoàn tiền:** `refund_requests`, `refund_items`, `refund_transactions`.
6. **Thông báo & Nhật ký:** `notifications`, `audit_logs`.

## 3. Ràng buộc quan trọng ở tầng Database (đã có trong `000001_init.up.sql`)
* `uq_active_booking_detail_slot`: Partial Unique Index trên `booking_details(court_slot_id) WHERE status IN ('RESERVED', 'CONFIRMED', 'IN_USE')`.
* `fk_court_slots_current_detail`: Composite FK `court_slots(current_booking_detail_id, id) → booking_details(id, court_slot_id)`.
* `UNIQUE(court_id, slot_date, time_slot_id)` trên `court_slots`.
* `UNIQUE(bank_reference)` trên cả `payment_transactions` và `refund_transactions`.
* `uq_notifications_user_dedup`: Partial Unique Index trên `notifications(user_id, deduplication_key) WHERE deduplication_key IS NOT NULL`.
* `CHECK (check_out_at IS NULL OR (check_in_at IS NOT NULL AND check_out_at >= check_in_at))` trên `booking_details`.

## 4. Dữ liệu Seed bắt buộc (`backend/cmd/seed/main.go`)
Script seed phải chạy **idempotent** (`ON CONFLICT DO NOTHING`) để chạy lại không lỗi:
1. **`roles` (3 dòng):** `CUSTOMER` (Khách hàng), `STAFF` (Nhân viên), `ADMIN` (Quản trị viên).
2. **`users` (tài khoản mẫu dev — mật khẩu đọc từ env hoặc băm BCrypt):**
   * 1 Admin (vd `admin@badminton.local`), 1 Staff (vd `staff@badminton.local`), 1 Customer mẫu (`customer@badminton.local`).
3. **`courts` (5 dòng):** `S1` (Sân 1) → `S5` (Sân 5), `status = 'ACTIVE'`.
4. **`operating_hours` (7 dòng):** `day_of_week = 1..7`, `05:00` → `23:00`, `is_open = true`.
5. **`time_slots` (18 dòng):** `05:00–06:00`, `06:00–07:00`, ..., `22:00–23:00`.
6. **`price_rules` (bảng giá mẫu minh họa cho đủ 5 sân × 7 ngày × 05:00–23:00, không để trống khung giờ):**
   * Giờ thường (`05:00–17:00`, Thứ 2–Thứ 6): `70.000đ/giờ`.
   * Giờ cao điểm (`17:00–23:00`, Thứ 2–Thứ 6): `100.000đ/giờ`.
   * Cuối tuần (Thứ 7, Chủ nhật, `05:00–23:00`): `100.000đ/giờ` (hoặc `120.000đ/giờ` khung `17:00–23:00`).
7. **`system_settings` (11 dòng):**
   * `slot_duration_minutes: 60`, `hold_duration_minutes: 15`, `verification_target_minutes: 30`, `minimum_booking_lead_minutes: 60`, `maximum_advance_days: 7`, `cancellation_lead_minutes: 120`, `refund_deadline_hours: 24`, `additional_payment_minutes: 30`, `timezone: "Asia/Ho_Chi_Minh"`, `support_hours: {"start":"05:00","end":"23:00"}`, `receiving_bank_account: {"bank_name":"Vietcombank","account_number":"0123456789","account_holder":"SAN CAU LONG DEMO"}`.
8. **`court_slots` (720 dòng):** Sinh sẵn cho `5 sân × 18 khung giờ × 8 ngày (D..D+7)` theo lịch Việt Nam.

## 5. Danh mục 22 kịch bản Integration Test DB (`DBT01–DBT22`)
* `DBT01–03`: Trùng email/SĐT, trùng mã sân, trùng `CourtSlot`.
* `DBT04–07`: Hai khách đặt đồng thời cùng slot (chỉ 1 thành công); 1 lượt lỗi rollback toàn đơn; đặt lại slot vừa hết hạn; gửi thanh toán đồng thời lúc Scheduler hết hạn.
* `DBT08–11`: Trùng mã giao dịch ngân hàng; 2 nhân viên cùng xác minh; 2 nhân viên cùng hoàn tiền (claim nguyên tử); hoàn vượt tổng tiền thực nhận.
* `DBT12–14`: Bảo trì trùng lịch đang hiệu lực; hủy sự cố 1 phần (giữ lượt còn lại); dùng lại token reset mật khẩu lần 2.
* `DBT15–18`: Chặn đơn nhiều ngày (`BR51`); đổi giá không đổi đơn cũ; thiếu giá không cho đặt (`BR53`); Scheduler chạy lặp không gửi trùng thông báo (`deduplication_key`).
* `DBT19–22`: Không xóa cứng sân có lịch sử; chặn tiền âm; gán `current_booking_detail_id` sai slot (bị composite FK chặn); chặn `check_out_at < check_in_at`.
