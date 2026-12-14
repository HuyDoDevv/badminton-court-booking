# 07. DANH SÁCH TASK TRIỂN KHAI — TÁCH RIÊNG `INFRA` / `BE` / `FE` & `MVP` / `MỞ RỘNG`

> Quy trình cho mỗi dòng bên dưới: **Chọn 1 Task → AI lên Plan (tách nhánh từ `develop`) → User gõ `Approve` → AI Implement & Verify → Đánh dấu `[x]` và ghi `docs/PROGRESS.md`**.

---

## 🟢 PHA 1 — CORE MVP (23 task: 3 `INFRA` + 11 `BE` + 9 `FE`)

### A. Hạ tầng & Khởi tạo (`INFRA` — 3 task)
- [x] **`INFRA-01`** *(M01 | P1 | Phụ thuộc: —)*: Tạo `docker-compose.yml` (`postgres:17-alpine`), `.env.example`, `.env` *(local)* và **`Makefile`** (`db-up`, `db-down`, `db-migrate-up`, `db-seed`, `db-reset`, `be-test`, `fe-build`, `verify`).
- [ ] **`INFRA-02`** *(M01 | P1 | Phụ thuộc: `INFRA-01`)*: Khởi tạo `backend/` (`go.mod`, `config`, `database` + `TransactionManager`), chạy `000001_init.up.sql` & viết `cmd/seed` idempotent (3 roles, 5 sân, 7 giờ, 18 slots, bảng giá mẫu, 11 settings, 720 `court_slots`, 3 user mẫu).
- [ ] **`INFRA-03`** *(M01 | P1 | Phụ thuộc: —)*: Khởi tạo `frontend/` (Vite + React + TS + Tailwind + Axios + React Router + proxy `/api → localhost:8080`) & tạo **`SETUP_GUIDE.md`** (hướng dẫn chạy local + tài khoản test mẫu).

### B. Backend MVP (`BE` — 11 task)
- [ ] **`BE-01`** *(M01 | P1 | Phụ thuộc: `INFRA-02`)*: Middleware (`AuthSession`, `RequireRole`, `RequestID`, JSON error `snake_case`) + `auth`/`user` lõi: Đăng ký (`Customer`), Đăng nhập (Session Cookie 24h/idle 2h), Đăng xuất, `/me`, Hồ sơ, Đổi mật khẩu.
- [ ] **`BE-02`** *(M02 | P1 | Phụ thuộc: `BE-01`)*: Module `court`, `pricing`, `setting`: CRUD sân (`UC25`), bảng giá chặn chồng lấn (`UC26`), giờ hoạt động (`UC27`).
- [ ] **`BE-03`** *(M02 | P1 | Phụ thuộc: `BE-02`)*: Public API: `GET /courts`, `GET /prices`, `GET /availability?date=` (lưới 5×18, kiểm tra `D..D+7`, `≥60p` `BR31`, thiếu giá `BR53`).
- [ ] **`BE-04`** *(M03 | P1 | Phụ thuộc: `BE-03`)*: `booking` (Customer): `POST /bookings/quote`, `POST /bookings` (khóa `court_slots` `id ASC` bằng `SELECT FOR UPDATE`, giữ chỗ 15p nguyên tử, snapshot giá), `GET /bookings/my`, `GET /bookings/:id`.
- [ ] **`BE-05`** *(M03 | P1 | Phụ thuộc: `BE-04`)*: `booking` (Staff): `GET /staff/bookings` (lọc/tìm kiếm/sort/phân trang server-side), `POST /staff/bookings` (đặt hộ khách có/chưa có tài khoản `BR24`).
- [ ] **`BE-06`** *(M04 | P1 | Phụ thuộc: `BE-04`)*: `payment` (P1) + `storage`: `GET /bookings/:id/payment-info`, `POST /bookings/:id/payment-submissions` (upload ảnh riêng tư), `GET /staff/evidence/:id`, `GET /staff/payment-submissions`, `POST /staff/bookings/:id/verify-payment` (đủ tiền → tự `CONFIRMED`).
- [ ] **`BE-07`** *(M03 | P1 | Phụ thuộc: `BE-04`)*: `scheduler` (P1): Cron mỗi phút tự động hết hạn đơn `PENDING_PAYMENT` quá 15p (`FR33`) & sinh bổ sung `court_slots` ngày `D+7`.
- [ ] **`BE-08`** *(M05 | P1 | Phụ thuộc: `BE-06`)*: `booking` (Cancel): `POST /bookings/:id/cancel` (`PENDING_PAYMENT` `BR39`, `CONFIRMED` ≥ 120p `BR19/BR60`, hủy thay khách `BR34/BR48` + tự sinh `refund_requests` & `refund_items`).
- [ ] **`BE-09`** *(M05 | P1 | Phụ thuộc: `BE-08`)*: `refund`: `GET /staff/refunds`, `PATCH /staff/refunds/:id/recipient` (`BR63`), `POST /staff/refunds/:id/claim` (nguyên tử), `POST /staff/refunds/:id/confirm` (`refund_transactions`, kiểm tra tổng hoàn ≤ thực nhận).
- [ ] **`BE-10`** *(M05 | P1 | Phụ thuộc: `BE-06`)*: `usage`: `check-in` (`UC21`), `complete` (mặc định `check_out_at = end_at` `BR62`, `UC22`), `no-show` (`UC23`), tổng hợp `bookings.status` (`BR46`).
- [ ] **`BE-11`** *(M05 | P1 | Phụ thuộc: `BE-04`)*: `maintenance`: `GET/POST/PATCH /staff/maintenances` (khóa `court_slots`, chặn trùng đơn còn hiệu lực `BR30`).

### C. Frontend MVP (`FE` — 9 task)
- [ ] **`FE-01`** *(M01 | P1 | Phụ thuộc: `INFRA-03`)*: `AuthContext`, Axios client, `ProtectedRoute`, 3 Layout (`Public`/`Staff`/`Admin`), Toast dùng chung (tối đa 3), `StatusBadge`, trang lỗi `401/403/404/500`.
- [ ] **`FE-02`** *(M01 | P1 | Phụ thuộc: `FE-01, BE-01`)*: Màn hình Auth & Hồ sơ lõi: `/login`, `/register`, `/profile`.
- [ ] **`FE-03`** *(M02–M03 | P1 | Phụ thuộc: `FE-01, BE-03, BE-04`)*: Trang chủ (`/`) & Lưới đặt sân `CourtGrid` (`/booking`: chọn ngày `D..D+7`, chọn nhiều ô 5×18, quote & tạo đơn).
- [ ] **`FE-04`** *(M04–M05 | P1 | Phụ thuộc: `FE-03, BE-06, BE-08`)*: Chi tiết đơn & Thanh toán (`/bookings/:id`: đếm ngược 15p, thông tin CK, upload biên lai, modal hủy đơn + nhập STK) & `/my-bookings`.
- [ ] **`FE-05`** *(M03 | P1 | Phụ thuộc: `FE-03, BE-05`)*: Staff: `/staff/dashboard`, `/staff/bookings` (search/sort/paginate server-side, bảng cuộn ngang mobile), `/staff/bookings/new` (đặt hộ dùng lại `CourtGrid`).
- [ ] **`FE-06`** *(M04 | P1 | Phụ thuộc: `FE-05, BE-06`)*: Staff: `/staff/payments` (`PaymentVerify` — xem ảnh biên lai riêng tư & xác minh đủ tiền).
- [ ] **`FE-07`** *(M05 | P1 | Phụ thuộc: `FE-05, BE-10`)*: Staff: `/staff/check-in` (Check-in / Complete / No-show theo từng chi tiết lượt).
- [ ] **`FE-08`** *(M05 | P1 | Phụ thuộc: `FE-05, BE-09, BE-11`)*: Staff: `/staff/refunds` (đếm ngược 24h, nhập STK thay khách đặt hộ, Claim, Confirm) & `/staff/maintenances`.
- [ ] **`FE-10`** *(M02 | P1 | Phụ thuộc: `FE-01, BE-02`)*: Admin: Cấu hình `/admin/courts`, `/admin/prices`, `/admin/operating-hours`.

---

## 🔵 PHA 2 — MỞ RỘNG & ĐÓNG GÓI BƯỚC 12 (15 task: 7 `BE` + 5 `FE` + 3 `REL`)

### D. Backend Mở rộng (`BE` — 7 task)
- [ ] **`BE-01b`** *(M06 | P2 | Phụ thuộc: `BE-01`)*: Bổ sung `mailpit` vào `docker-compose.yml`/`.env.example` + `mailer` (SMTP) + Quên & đặt lại mật khẩu 1 lần 15 phút (`UC04`) + thu hồi phiên cũ.
- [ ] **`BE-12a`** *(M06 | P2 | Phụ thuộc: `BE-06`)*: `notification` (`GET /notifications`, `PATCH /notifications/:id/read`) & ghi thông báo sự kiện đặt/xác minh/hủy/hoàn.
- [ ] **`BE-12b`** *(M06 | P2 | Phụ thuộc: `BE-09, BE-10`)*: `audit` (`/admin/audit-logs`), Admin `users` (khóa TK thu hồi session), `/staff/transactions`, `report` (doanh thu, số đơn, hiệu suất đặt & dùng thực tế, hoàn tiền).
- [ ] **`BE-13`** *(M07 | P2 | Phụ thuộc: `BE-06, BE-09`)*: `payment` (Reconcile): `POST /staff/bookings/:id/reconcile` — toàn bộ logic `payment_reconciliations` (thiếu tiền chặn trần `BR59`, thừa tiền tự tạo hoàn, chuyển muộn `BR42`, xác minh muộn `BR44`).
- [ ] **`BE-14`** *(M07 | P2 | Phụ thuộc: `BE-08, BE-10`)*: `incident`: `GET/POST /admin/incidents` — Admin hủy riêng chi tiết bị ảnh hưởng kể cả đang `IN_USE` (`BR45/BR61`), hoàn 100% + `refund_items`.
- [ ] **`BE-15a`** *(M07 | P2 | Phụ thuộc: `BE-07, BE-12a`)*: `scheduler` (P2): Cảnh báo xác minh quá 30p trong khung giờ hỗ trợ `05:00–23:00` (`BR49`) & ưu tiên đến giờ sân (`deduplication_key`).
- [ ] **`BE-15b`** *(M08 | P2 | Phụ thuộc: `BE-13, BE-14, BE-15a`)*: Bộ Integration Tests PostgreSQL cho 22 kịch bản `DBT01–DBT22` (Bước 11).

### E. Frontend Mở rộng (`FE` — 5 task)
- [ ] **`FE-02b`** *(M06 | P2 | Phụ thuộc: `FE-02, BE-01b`)*: Màn hình `/forgot-password` & `/reset-password`.
- [ ] **`FE-09`** *(M06 | P2 | Phụ thuộc: `FE-01, BE-12a`)*: Thông báo trên web (`/notifications` + chuông thông báo trên Header).
- [ ] **`FE-11`** *(M06 | P2 | Phụ thuộc: `FE-01, BE-12b`)*: Admin: `/admin/users`, `/admin/reports` (biểu đồ `Recharts`), `/admin/audit-logs`.
- [ ] **`FE-12`** *(M07 | P2 | Phụ thuộc: `FE-06, BE-13`)*: Staff: Mở rộng form `PaymentVerify` (`/staff/payments`) thêm lựa chọn đối soát (*Thiếu / Không thấy / Thừa / Chuyển muộn*) gọi `BE-13`.
- [ ] **`FE-13`** *(M07 | P2 | Phụ thuộc: `FE-10, BE-14`)*: Admin: `/admin/incidents` (xem trước lượt bị ảnh hưởng & xác nhận hủy sự cố 1 phần) gọi `BE-14`.

### F. Đóng gói, Tài liệu cuối & Kịch bản Demo — Bước 12 (`REL` — 3 task)
- [ ] **`REL-01`** *(M08 | Bước 12)*: Đóng gói `Dockerfile` cho `backend/` và `frontend/` + cập nhật `docker-compose.yml` chạy full-stack 1 lệnh cho buổi demo.
- [ ] **`REL-02`** *(M08 | Bước 12)*: Rà soát và cập nhật bản Word báo cáo cuối cùng khớp 100% với mã nguồn & kết quả kiểm thử thực tế.
- [ ] **`REL-03`** *(M08 | Bước 12)*: Soạn kịch bản demo bảo vệ 5–10 phút (5 luồng chính: Đặt sân → Thanh toán/Xác minh → Check-in/Complete → Hủy/Hoàn tiền → Báo cáo/Chống trùng lịch) & merge `develop → main`.
