# 07. DANH SÁCH TASK TRIỂN KHAI — TÁCH RIÊNG `INFRA` / `BE` / `FE` & CHẺ SUB-TASK THEO SIZE CAP

> Quy trình cho mỗi dòng: **Chọn 1 Task/Sub-task (~200–450 dòng) → AI lên Plan (tách nhánh từ `develop`) → User gõ `Approve` → AI Implement & `make verify` → Đánh dấu `[x]`, ghi `docs/PROGRESS.md` & `docs/RESULT.md`**.

---

## 🟢 PHA 1 — CORE MVP (34 task/sub-task: 3 `INFRA` ✅ + 16 `BE` + 15 `FE`)

### A. Hạ tầng & Khởi tạo (`INFRA` — 3/3 ✅)
- [x] **`INFRA-01`** *(M01 | P1 | Phụ thuộc: —)*: Tạo `docker-compose.yml` (`postgres:18.7-alpine`), `.env.example`, `.env` *(local)* và **`Makefile`** (`db-up`, `db-down`, `db-migrate-up`, `db-seed`, `db-reset`, `be-run`, `be-check`, `fe-dev`, `fe-build`, `dev`, `verify`).
- [x] **`INFRA-02`** *(M01 | P1 | Phụ thuộc: `INFRA-01`)*: Khởi tạo `backend/` theo chuẩn `project-mini-e-commerce` (`cmd/api`, `cmd/seed`, `app`, `config`, `db` GORM + `TransactionManager`, `middleware`, `validation`, `utils/response`, module mẫu `Court`).
- [x] **`INFRA-03`** *(M01 | P1 | Phụ thuộc: —)*: Khởi tạo `frontend/` (Vite + React 19 + TS + Tailwind v4 + Axios + Router + proxy `/api → 8080`) & tạo **`SETUP_GUIDE.md`**.

### B. Backend MVP (`BE` — 16 sub-task, thứ tự Dependency-First)
- [ ] **`BE-01.1`** *(M01 | P1 | Phụ thuộc: `INFRA-02`)*: Model (`User`, `Role`, `UserSession`) + Repository + API **Đăng ký** (`POST /auth/register`, gán cứng `CUSTOMER`, băm `bcrypt`).
- [ ] **`BE-01.2`** *(M01 | P1 | Phụ thuộc: `BE-01.1`)*: API **Đăng nhập / Đăng xuất** (`POST /auth/login`, `POST /auth/logout`, HttpOnly Cookie `sid` 24h/idle 2h) + **Middleware `AuthSession` & `RequireRole`**.
- [ ] **`BE-01.3`** *(M01 | P1 | Phụ thuộc: `BE-01.2`)*: API **Hồ sơ & Đổi mật khẩu** (`GET /me`, `PATCH /me`, `POST /me/change-password`).
- [ ] **`BE-02.1`** *(M02 | P1 | Phụ thuộc: `BE-01.2`)*: Admin **Quản lý sân** (`POST/PATCH /admin/courts`, không xóa cứng) & **Giờ hoạt động** (`GET/PUT /admin/operating-hours`).
- [ ] **`BE-02.2`** *(M02 | P1 | Phụ thuộc: `BE-02.1`)*: Admin **Quản lý bảng giá** (`GET/POST/PATCH /admin/price-rules`, kiểm tra không chồng lấn `BR27`, `BR53`).
- [ ] **`BE-03`** *(M02 | P1 | Phụ thuộc: `BE-02.2`)*: Public API tra cứu: `GET /prices?date=` & `GET /availability?date=` (lưới 5×18, kiểm tra `D..D+7`, `≥ 60p` `BR31`, thiếu giá `BR53`).
- [ ] **`BE-04.1`** *(M03 | P1 | Phụ thuộc: `BE-03`)*: Model (`Booking`, `BookingDetail`, `CourtSlot`) + Repository + `POST /bookings/quote` (tính tổng tiền từ `price_rules`, kiểm tra cùng 1 ngày `BR51`, `D..D+7`, `≥ 60p`).
- [ ] **`BE-04.2`** *(M03 | P1 | Phụ thuộc: `BE-04.1`)*: `POST /bookings` (khóa `court_slots` `id ASC` bằng `SELECT FOR UPDATE`, giữ chỗ 15p nguyên tử, snapshot giá) + `GET /bookings/my` + `GET /bookings/:id`.
- [ ] **`BE-05`** *(M03 | P1 | Phụ thuộc: `BE-04.2`)*: Staff Booking: `GET /staff/bookings` (search/sort/paginate server-side) & `POST /staff/bookings` (đặt hộ khách có/chưa có tài khoản `BR24`).
- [ ] **`BE-06.1`** *(M04 | P1 | Phụ thuộc: `BE-04.2`)*: Storage ảnh biên lai riêng tư + `GET /bookings/:id/payment-info` + `POST /bookings/:id/payment-submissions` (`PENDING_VERIFICATION`) + `GET /staff/evidence/:submissionId`.
- [ ] **`BE-06.2`** *(M04 | P1 | Phụ thuộc: `BE-06.1`)*: `GET /staff/payment-submissions` + `POST /staff/bookings/:id/verify-payment` (ghi `payment_transactions` `UQ(bank_reference)`, tự chuyển `CONFIRMED` & `court_slots → BOOKED`).
- [ ] **`BE-07`** *(M03 | P1 | Phụ thuộc: `BE-04.2`)*: `scheduler` (P1): Cron mỗi phút hết hạn đơn `PENDING_PAYMENT` quá 15p (`FR33`) & sinh bổ sung `court_slots` ngày `D+7`.
- [ ] **`BE-08`** *(M05 | P1 | Phụ thuộc: `BE-06.2`)*: Hủy đơn `POST /bookings/:id/cancel` (`PENDING_PAYMENT` `BR39`, `CONFIRMED` ≥ 120p `BR19/BR60`, hủy thay `BR34/BR48` + tự sinh `refund_requests` & `refund_items`).
- [ ] **`BE-09`** *(M05 | P1 | Phụ thuộc: `BE-08`)*: Hoàn tiền cơ bản: `GET /staff/refunds`, `PATCH /recipient` (`BR63`), `POST /claim` (nguyên tử), `POST /confirm` (`refund_transactions`, kiểm tra tổng hoàn ≤ thực nhận).
- [ ] **`BE-10`** *(M05 | P1 | Phụ thuộc: `BE-06.2`)*: Sử dụng sân: `check-in` (`UC21`), `complete` (mặc định `check_out_at = end_at` `BR62`, `UC22`), `no-show` (`UC23`), tổng hợp `bookings.status` (`BR46`).
- [ ] **`BE-11`** *(M05 | P1 | Phụ thuộc: `BE-04.2`)*: Bảo trì sân: `GET/POST/PATCH /staff/maintenances` (khóa `court_slots`, chặn trùng đơn hiệu lực `BR30`).

### C. Frontend MVP (`FE` — 15 sub-task)
- [ ] **`FE-01.1`** *(M01 | P1 | Phụ thuộc: `INFRA-03`)*: `AuthContext`, `ProtectedRoute`, `ToastProvider` (tối đa 3), `StatusBadge` & trang lỗi `401/403/404/500`.
- [ ] **`FE-01.2`** *(M01 | P1 | Phụ thuộc: `FE-01.1`)*: 3 Layout chuẩn (`PublicLayout`, `StaffLayout`, `AdminLayout` — full-width `min-w-0`, sidebar responsive).
- [ ] **`FE-02`** *(M01 | P1 | Phụ thuộc: `FE-01.2, BE-01.3`)*: Màn hình Auth & Hồ sơ lõi: `/login`, `/register`, `/profile` (kèm đổi mật khẩu).
- [ ] **`FE-03.1`** *(M02 | P1 | Phụ thuộc: `FE-01.2, BE-03`)*: Trang chủ (`/`) & component `CourtGrid` (`5 sân × 18 khung giờ`, chọn ngày `D..D+7`, hiển thị giá & màu trạng thái).
- [ ] **`FE-03.2`** *(M03 | P1 | Phụ thuộc: `FE-03.1, BE-04.2`)*: Trang `/booking` (chọn nhiều ô, gọi `/bookings/quote`, panel tóm tắt tổng tiền & tạo đơn).
- [ ] **`FE-04.1`** *(M04 | P1 | Phụ thuộc: `FE-03.2, BE-06.1`)*: `/my-bookings` & `/bookings/:id` phần thanh toán (đếm ngược 15p, QR VietQR tĩnh, form gửi thông tin CK & upload biên lai).
- [ ] **`FE-04.2`** *(M05 | P1 | Phụ thuộc: `FE-04.1, BE-08`)*: Modal hủy đơn trên `/bookings/:id` (`PENDING_PAYMENT` và `CONFIRMED` ≥ 120p + nhập STK nhận hoàn).
- [ ] **`FE-05.1`** *(M03 | P1 | Phụ thuộc: `FE-01.2, BE-05`)*: Staff: `/staff/dashboard` & `/staff/bookings` (search/sort/paginate server-side, bảng cuộn ngang mobile).
- [ ] **`FE-05.2`** *(M03 | P1 | Phụ thuộc: `FE-03.1, FE-05.1`)*: Staff: `/staff/bookings/new` (đặt hộ khách vãng lai/có TK, tái dùng `CourtGrid`).
- [ ] **`FE-06`** *(M04 | P1 | Phụ thuộc: `FE-05.1, BE-06.2`)*: Staff: `/staff/payments` (`PaymentVerify` — xem ảnh biên lai riêng tư & xác minh đủ tiền).
- [ ] **`FE-07`** *(M05 | P1 | Phụ thuộc: `FE-05.1, BE-10`)*: Staff: `/staff/check-in` (Check-in / Complete / No-show theo từng chi tiết lượt).
- [ ] **`FE-08.1`** *(M05 | P1 | Phụ thuộc: `FE-05.1, BE-09`)*: Staff: `/staff/refunds` (đếm ngược 24h, nhập STK thay khách đặt hộ `BR63`, Claim, Confirm).
- [ ] **`FE-08.2`** *(M05 | P1 | Phụ thuộc: `FE-05.1, BE-11`)*: Staff: `/staff/maintenances` (danh sách & form tạo/hủy lịch bảo trì).
- [ ] **`FE-10.1`** *(M02 | P1 | Phụ thuộc: `FE-01.2, BE-02.1`)*: Admin: `/admin/courts` & `/admin/operating-hours`.
- [ ] **`FE-10.2`** *(M02 | P1 | Phụ thuộc: `FE-10.1, BE-02.2`)*: Admin: `/admin/prices` (bảng giá theo sân/thứ/khung giờ).

---

## 🔵 PHA 2 — MỞ RỘNG & ĐÓNG GÓI BƯỚC 12 (15 task: 7 `BE` + 5 `FE` + 3 `REL`)

### D. Backend Mở rộng (`BE` — 7 task)
- [ ] **`BE-01b`** *(M06 | P2 | Phụ thuộc: `BE-01.3`)*: Bổ sung `mailpit` vào `docker-compose.yml`/`.env.example` + `mailer` (SMTP) + Quên & đặt lại mật khẩu 1 lần 15 phút (`UC04`) + thu hồi phiên cũ.
- [ ] **`BE-12a`** *(M06 | P2 | Phụ thuộc: `BE-06.2`)*: `notification` (`GET /notifications`, `PATCH /notifications/:id/read`) & ghi thông báo sự kiện đặt/xác minh/hủy/hoàn.
- [ ] **`BE-12b`** *(M06 | P2 | Phụ thuộc: `BE-09, BE-10`)*: `audit` (`/admin/audit-logs`), Admin `users` (khóa TK thu hồi session), `/staff/transactions`, `report` (doanh thu, số đơn, hiệu suất đặt & dùng thực tế, hoàn tiền).
- [ ] **`BE-13`** *(M07 | P2 | Phụ thuộc: `BE-06.2, BE-09`)*: `payment` (Reconcile): `POST /staff/bookings/:id/reconcile` — toàn bộ logic `payment_reconciliations` (thiếu tiền chặn trần `BR59`, thừa tiền tự tạo hoàn, chuyển muộn `BR42`, xác minh muộn `BR44`).
- [ ] **`BE-14`** *(M07 | P2 | Phụ thuộc: `BE-08, BE-10`)*: `incident`: `GET/POST /admin/incidents` — Admin hủy riêng chi tiết bị ảnh hưởng kể cả đang `IN_USE` (`BR45/BR61`), hoàn 100% + `refund_items`.
- [ ] **`BE-15a`** *(M07 | P2 | Phụ thuộc: `BE-07, BE-12a`)*: `scheduler` (P2): Cảnh báo xác minh quá 30p trong khung giờ hỗ trợ `05:00–23:00` (`BR49`) & ưu tiên đến giờ sân (`deduplication_key`).
- [ ] **`BE-15b`** *(M08 | P2 | Phụ thuộc: `BE-13, BE-14, BE-15a`)*: Bộ Unit/Integration Tests PostgreSQL cho 22 kịch bản `DBT01–DBT22` (Bước 11).

### E. Frontend Mở rộng (`FE` — 5 task)
- [ ] **`FE-02b`** *(M06 | P2 | Phụ thuộc: `FE-02, BE-01b`)*: Màn hình `/forgot-password` & `/reset-password`.
- [ ] **`FE-09`** *(M06 | P2 | Phụ thuộc: `FE-01.2, BE-12a`)*: Thông báo trên web (`/notifications` + chuông thông báo trên Header).
- [ ] **`FE-11`** *(M06 | P2 | Phụ thuộc: `FE-01.2, BE-12b`)*: Admin: `/admin/users`, `/admin/reports` (biểu đồ `Recharts`), `/admin/audit-logs`.
- [ ] **`FE-12`** *(M07 | P2 | Phụ thuộc: `FE-06, BE-13`)*: Staff: Mở rộng form `PaymentVerify` (`/staff/payments`) thêm lựa chọn đối soát (*Thiếu / Không thấy / Thừa / Chuyển muộn*) gọi `BE-13`.
- [ ] **`FE-13`** *(M07 | P2 | Phụ thuộc: `FE-10.1, BE-14`)*: Admin: `/admin/incidents` (xem trước lượt bị ảnh hưởng & xác nhận hủy sự cố 1 phần) gọi `BE-14`.

### F. Đóng gói, Tài liệu cuối & Kịch bản Demo — Bước 12 (`REL` — 3 task)
- [ ] **`REL-01`** *(M08 | Bước 12)*: Đóng gói `Dockerfile` cho `backend/` và `frontend/` + cập nhật `docker-compose.yml` chạy full-stack 1 lệnh cho buổi demo.
- [ ] **`REL-02`** *(M08 | Bước 12)*: Rà soát và cập nhật bản Word báo cáo cuối cùng khớp 100% với mã nguồn & kết quả kiểm thử thực tế.
- [ ] **`REL-03`** *(M08 | Bước 12)*: Soạn kịch bản demo bảo vệ 5–10 phút & merge `develop → main`.
