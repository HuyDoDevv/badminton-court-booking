# 07. DANH SÁCH TASK TRIỂN KHAI — TÁCH RIÊNG `INFRA` / `BE` / `FE` & CHẺ SUB-TASK THEO SIZE CAP

> Quy trình cho mỗi dòng: **Chọn 1 Task/Sub-task (~200–450 dòng) → AI lên Plan (tách nhánh từ `develop`) → User gõ `Approve` → AI Implement & `make verify` → Đánh dấu `[x]`, ghi `docs/PROGRESS.md` & `docs/RESULT.md`**.

---

## 🟢 PHA 1 — HẠ TẦNG, BACKEND MVP & FRONTEND FULL-UI (FE-First)

### A. Hạ tầng & Khởi tạo (`INFRA` — 3/3 ✅)
- [x] **`INFRA-01`** *(M01 | P1 | Phụ thuộc: —)*: Tạo `docker-compose.yml` (`postgres:18.7-alpine`), `.env.example`, `.env` *(local)* và **`Makefile`** (`db-up`, `db-down`, `db-migrate-up`, `db-seed`, `db-reset`, `be-run`, `be-check`, `fe-dev`, `fe-build`, `dev`, `verify`).
- [x] **`INFRA-02`** *(M01 | P1 | Phụ thuộc: `INFRA-01`)*: Khởi tạo `backend/` theo chuẩn `project-mini-e-commerce` (`cmd/api`, `cmd/seed`, `app`, `config`, `db` GORM + `TransactionManager`, `middleware`, `validation`, `utils/response`, module mẫu `Court`).
- [x] **`INFRA-03`** *(M01 | P1 | Phụ thuộc: —)*: Khởi tạo `frontend/` (Vite + React 19 + TS + Tailwind v4 + Axios + Router + proxy `/api → 8080`) & tạo **`SETUP_GUIDE.md`**.

### B. Backend MVP (`BE` — 16 sub-task, thứ tự Dependency-First)
- [x] **`BE-01.1`** *(M01 | P1 | Phụ thuộc: `INFRA-02`)*: Model (`User`, `Role`, `UserSession`) + Repository + API **Đăng ký** (`POST /auth/register`, gán cứng `CUSTOMER`, băm `bcrypt`).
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

### C. Frontend Full-UI — Chạy Mock Service trước (`FE` — 15 sub-task theo PR Size Cap `~200–450` dòng)
> **Chiến lược FE-First:** Toàn bộ 25 màn hình theo thiết kế `ui-design-v2/` ("Court Line") được chia thành 15 sub-task nhỏ (thuộc 8 nhóm `FE-01` → `FE-08`), chạy qua `src/services/` (Mock + DTO `snake_case`). Khi hoàn tất Backend chỉ cần bật `VITE_USE_MOCK=false` ở `INT-01`.

- [x] **`FE-01`** *(`feat/FE-01-design-system-and-layouts` | Phụ thuộc: `INFRA-03`)*: Theme **Court Line** (Tailwind v4), bộ SVG icon, UI primitives (`Button`, `StatusBadge`, `Modal`, `ToastProvider`, `GlobalTooltip`), `AuthContext` + `ProtectedRoute`, 3 layout (`PublicLayout`, `StaffLayout`, `AdminLayout`), `/design-system`, 4 trang lỗi (`401/403/404/500`).
- [x] **`FE-02`** *(`feat/FE-02-auth-and-account` | Phụ thuộc: `FE-01` | Nối sau: `BE-01.2, BE-01.3, BE-01b, BE-12a`)*: `authService.ts`, 4 trang Auth split-screen (`/login`, `/register`, `/forgot-password`, `/reset-password`), `/profile` & `/notifications`.
- [x] **`FE-03.1`** *(`feat/FE-03.1-home-and-booking-service` | ~320 dòng | Phụ thuộc: `FE-01` | Nối sau: `BE-03`)*: `bookingService.ts` (mock 5 sân, bảng giá, lịch 14 ngày) & **Trang chủ `/`** (Hero, sơ đồ 5 sân SVG live, bảng giá, quy trình 5 bước, chính sách).
- [x] **`FE-03.2`** *(`feat/FE-03.2-booking-grid` | ~400 dòng | Phụ thuộc: `FE-03.1` | Nối sau: `BE-03, BE-04.1, BE-04.2`)*: **Lưới đặt sân `/booking`** (slider 14 ngày `< >`, ma trận 5×18 desktop + mobile, chọn nhiều sân/giờ, vé tạm tính ticket-cut, cảnh báo mốc 2h, modal giữ chỗ 15p).
- [x] **`FE-04.1`** *(`feat/FE-04.1-my-bookings-and-cancel-modal` | ~260 dòng | Phụ thuộc: `FE-03.1` | Nối sau: `BE-04.2, BE-08`)*: **Lịch sử đơn `/my-bookings`** (lọc tab trạng thái, thẻ đơn) & `CancelBookingModal` dùng chung (hủy đơn `CONFIRMED` ≥ 120p + nhập STK hoàn 100%).
- [x] **`FE-04.2`** *(`feat/FE-04.2-booking-detail-payment` | ~420 dòng | Phụ thuộc: `FE-04.1` | Nối sau: `BE-06.1, BE-08`)*: **Chi tiết đơn & Thanh toán `/bookings/:id`** (stepper 4 bước, đếm ngược 15p realtime, VietQR + chép nhanh, gửi mã GD + upload ảnh biên lai, hủy chưa CK `BR39`, trạng thái `PENDING_VERIFICATION` & `CONFIRMED`).
- [x] **`FE-05.1`** *(`feat/FE-05.1-staff-dashboard` | ~300 dòng | Phụ thuộc: `FE-01` | Nối sau: `BE-05`)*: `staffService.ts` (mock vận hành) & **Staff Dashboard `/staff/dashboard`** (4 KPI cảnh báo quá 30p/hạn 24h, timeline 5 sân, hàng đợi ưu tiên).
- [x] **`FE-05.2`** *(`feat/FE-05.2-staff-bookings-walkin` | ~380 dòng | Phụ thuộc: `FE-05.1` | Nối sau: `BE-05`)*: **Quản lý đơn `/staff/bookings`** (tìm/lọc/phân trang, modal hủy thay khách `BR19-20`) & **Đặt hộ khách vãng lai `/staff/bookings/new`** (`BR24`).
- [x] **`FE-06.1`** *(`feat/FE-06.1-staff-payment-verify` | ~320 dòng | Phụ thuộc: `FE-05.1` | Nối sau: `BE-06.2, BE-13`)*: **Xác minh & Đối soát thanh toán `/staff/payments`** (hàng đợi ưu tiên, khung biên lai riêng tư, form gộp 4 kết quả Đủ/Thiếu `BR43,59`/Thừa `BR37`/Muộn `BR42`).
- [x] **`FE-06.2`** *(`feat/FE-06.2-staff-checkin` | ~240 dòng | Phụ thuộc: `FE-05.1` | Nối sau: `BE-10`)*: **Bảng nhận sân `/staff/check-in`** (nhóm theo giờ chơi, Check-in, Check-out `BR62`, No-show `BR25`, chặn check-in khi chưa xác minh).
- [x] **`FE-07.1`** *(`feat/FE-07.1-staff-refunds` | ~260 dòng | Phụ thuộc: `FE-05.1` | Nối sau: `BE-09`)*: **Hoàn tiền `/staff/refunds`** (đếm ngược hạn 24h, 3 bước: Nhập STK thay khách vãng lai `BR63` → Claim → Nhập mã GD đã hoàn).
- [x] **`FE-07.2`** *(`feat/FE-07.2-staff-maintenances` | ~200 dòng | Phụ thuộc: `FE-05.1` | Nối sau: `BE-11`)*: **Bảo trì `/staff/maintenances`** (danh sách lịch bảo trì & form tạo/hủy có cảnh báo chặn trùng đơn `BR30`).
- [ ] **`FE-08.1`** *(`feat/FE-08.1-admin-courts-prices` | ~360 dòng | Phụ thuộc: `FE-01` | Nối sau: `BE-02.1, BE-02.2`)*: `adminService.ts` (mock) + **Sân & Giờ hoạt động `/admin/courts`** + **Bảng giá `/admin/prices`** (kèm thanh độ phủ 18 khung giờ `BR27`).
- [ ] **`FE-08.2`** *(`feat/FE-08.2-admin-incidents-users` | ~360 dòng | Phụ thuộc: `FE-08.1` | Nối sau: `BE-12b, BE-14`)*: **Sự cố sân `/admin/incidents`** (xem trước lượt ảnh hưởng kể cả `IN_USE`, hủy 1 phần + hoàn 100% `BR61`) & **Người dùng `/admin/users`** (tạo Staff, khóa/mở tài khoản).
- [ ] **`FE-08.3`** *(`feat/FE-08.3-admin-reports-audit` | ~380 dòng | Phụ thuộc: `FE-08.1` | Nối sau: `BE-12b`)*: **Báo cáo thống kê `/admin/reports`** (4 KPI tài chính, biểu đồ doanh thu thu/ròng/hoàn 7 ngày, hiệu suất 5 sân) & **Nhật ký thao tác `/admin/audit-logs`** (lọc & modal diff `old_data / new_data`).

---

## 🔵 PHA 2 — BACKEND MỞ RỘNG, NỐI API & ĐÓNG GÓI BƯỚC 12 (11 task: 7 `BE` + 1 `INT` + 3 `REL`)

### D. Backend Mở rộng (`BE` — 7 task)
- [ ] **`BE-01b`** *(M06 | P2 | Phụ thuộc: `BE-01.3`)*: Bổ sung `mailpit` vào `docker-compose.yml`/`.env.example` + `mailer` (SMTP) + Quên & đặt lại mật khẩu 1 lần 15 phút (`UC04`) + thu hồi phiên cũ.
- [ ] **`BE-12a`** *(M06 | P2 | Phụ thuộc: `BE-06.2`)*: `notification` (`GET /notifications`, `PATCH /notifications/:id/read`) & ghi thông báo sự kiện đặt/xác minh/hủy/hoàn.
- [ ] **`BE-12b`** *(M06 | P2 | Phụ thuộc: `BE-09, BE-10`)*: `audit` (`/admin/audit-logs`), Admin `users` (khóa TK thu hồi session), `/staff/transactions`, `report` (doanh thu, số đơn, hiệu suất đặt & dùng thực tế, hoàn tiền).
- [ ] **`BE-13`** *(M07 | P2 | Phụ thuộc: `BE-06.2, BE-09`)*: `payment` (Reconcile): `POST /staff/bookings/:id/reconcile` — toàn bộ logic `payment_reconciliations` (thiếu tiền chặn trần `BR59`, thừa tiền tự tạo hoàn, chuyển muộn `BR42`, xác minh muộn `BR44`).
- [ ] **`BE-14`** *(M07 | P2 | Phụ thuộc: `BE-08, BE-10`)*: `incident`: `GET/POST /admin/incidents` — Admin hủy riêng chi tiết bị ảnh hưởng kể cả đang `IN_USE` (`BR45/BR61`), hoàn 100% + `refund_items`.
- [ ] **`BE-15a`** *(M07 | P2 | Phụ thuộc: `BE-07, BE-12a`)*: `scheduler` (P2): Cảnh báo xác minh quá 30p trong khung giờ hỗ trợ `05:00–23:00` (`BR49`) & ưu tiên đến giờ sân (`deduplication_key`).
- [ ] **`BE-15b`** *(M08 | P2 | Phụ thuộc: `BE-13, BE-14, BE-15a`)*: Bộ Unit/Integration Tests PostgreSQL cho 22 kịch bản `DBT01–DBT22` (Bước 11).

### E. Nối Frontend với Backend thật (`INT` — 1 task)
- [ ] **`INT-01`** *(Phụ thuộc: `FE-01..08` & `BE` tương ứng)*: Chuyển `src/services/*` từ Mock sang gọi REST API thật (`VITE_USE_MOCK=false`, `apiClient`), kiểm thử end-to-end luồng đặt sân, thanh toán, xác minh, check-in, hoàn tiền và quản trị.

### F. Đóng gói, Tài liệu cuối & Kịch bản Demo — Bước 12 (`REL` — 3 task)
- [ ] **`REL-01`** *(M08 | Bước 12)*: Đóng gói `Dockerfile` cho `backend/` và `frontend/` + cập nhật `docker-compose.yml` chạy full-stack 1 lệnh cho buổi demo.
- [ ] **`REL-02`** *(M08 | Bước 12)*: Rà soát và cập nhật bản Word báo cáo cuối cùng khớp 100% với mã nguồn & kết quả kiểm thử thực tế.
- [ ] **`REL-03`** *(M08 | Bước 12)*: Soạn kịch bản demo bảo vệ 5–10 phút & merge `develop → main`.
