# PROGRESS.md — Bộ nhớ triển khai giữa các phiên

> **Quy tắc bắt buộc:** Sau mỗi lần hoàn thành và verify 1 task (`INFRA-xx` / `BE-xx` / `FE-xx` / `REL-xx`), Coding Agent phải cập nhật file này để các phiên làm việc sau giữ đúng context.

---

## 1. Trạng thái hiện tại
* **Active Milestone:** `M01 — Hạ tầng, Cơ sở dữ liệu & Auth lõi (MVP)`
* **Nhánh mặc định:** `develop` | **Nhánh release cuối:** `main`
* **Tiến độ Pha 1 (Hạ tầng, BE MVP & FE Full-UI):** `INFRA`: 3/3 ✅ | `BE`: 1/16 | `FE`: **15/15 ✅ (Hoàn tất 100% Frontend — 25/25 route thật, 0 placeholder)**
* **Tiến độ Pha 2 (BE Mở rộng, Nối API & Bước 12):** `BE`: 0/7 | `INT`: 0/1 | `REL`: 0/3
* **Giai đoạn đồ án:** Đã hoàn tất 100% Frontend theo thiết kế "Court Line" (`FE-01..FE-08.3`); sẵn sàng quay sang triển khai Backend từ **`BE-01.2`** (Đăng nhập/Đăng xuất Session Cookie + Middleware `AuthSession` & `RequireRole`) rồi nối API ở **`INT-01`**

## 2. Tài sản nền tảng đã sẵn sàng trong Repo
* `backend/migrations/000001_init.up.sql` & `000001_init.down.sql` — Schema PostgreSQL 17 hoàn chỉnh (22 bảng, 40 FK, Partial Unique Index, Composite FK, 20 index).
* `docs/diagrams/ERD_dat_san_cau_long_v1.6_clean.drawio` — Sơ đồ ERD bản sạch (đã sửa 16 nhãn `FK NULL / NN`).
* `docs/reference/Tai_lieu_tong_hop_dat_san_cau_long_v1.7.docx` — Tài liệu tổng hợp phân tích & thiết kế Bước 1–Bước 9.
* `README.md` (giới thiệu dự án thuần túy cho GitHub), `AGENTS.md`, `PRODUCT_VISION.md`, `docs/HUMAN_WORKFLOW.md`, `docs/00..08`.

## 3. Nhật ký các Task đã hoàn thành

| Ngày | Task ID | Tóm tắt kết quả thực tế | Verification |
| :---: | :---: | :--- | :--- |
| 2026-12-12 | `docs/mvp-scope-and-standards` | Chốt phân tách Pha 1 (MVP: 23 task) vs. Pha 2 (Mở rộng: 15 task), tách `README.md` sạch & `docs/HUMAN_WORKFLOW.md`, khóa JSON `snake_case`, bổ sung `Makefile`/`SETUP_GUIDE.md`/Bước 12 | Rà soát file & `git status` trên nhánh `docs/mvp-scope-and-standards` |
| 2026-12-14 | `INFRA-01` | Tạo `docker-compose.yml` (PostgreSQL 18.7), `.env.example` (placeholder), `.env` (local), `Makefile` (`db-up`, `db-down`, `db-migrate-up/down`, `db-seed`, `db-reset`, `be-test`, `fe-build`, `verify`) trên nhánh `feat/INFRA-01-docker-setup` | `docker compose config` PASS, `make db-up` PASS (`healthy`), `make db-migrate-up` PASS (22/22 bảng), `make help`/`make verify` PASS |
| 2026-12-15 | `INFRA-02` | Khởi tạo `backend/` theo cấu trúc `project-mini-e-commerce` (`cmd/api`, `cmd/seed`, `internal/{app,config,db,middleware,routes,validation,utils}`), GORM + `TransactionManager`, `ResponseError`/`HandleValidationErrors`/`RecoveryMiddleware` chi tiết + `trace_id`, dọn `.gitkeep` & tạm gác viết test sang sau | `make be-check` (`go vet` + `go build ./...`) PASS |
| 2026-12-15 | `INFRA-03` | Khởi tạo `frontend/` (Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router + Axios + proxy `/api → 8080`), tạo `SETUP_GUIDE.md`, thêm `make fe-dev` trên nhánh `feat/INFRA-03-frontend-bootstrap-setup-guide` | `npm install` PASS (110 pkgs, 0 vulnerabilities), `make verify` (`be-check` + `tsc --noEmit` + `vite build`) PASS |
| 2026-12-15 | `BE-01.1` | Tạo Models (`Role`, `User`, `UserSession`), Repositories (`RoleRepository`, `UserRepository`, `SessionRepository`), và API `POST /api/v1/auth/register` (gán cứng `CUSTOMER`, băm `bcrypt`, bắt trùng email/SĐT `409`) trên nhánh `feat/BE-01.1-auth-register` | `make be-check` (`go vet ./... && go build ./...`) PASS |
| 2026-12-15 | `FE-01` | Nạp theme "Court Line" vào Tailwind CSS v4 (`src/index.css`), bộ SVG `Icons`, `Button`, `StatusBadge`, `Modal`, `ToastProvider`, `GlobalTooltip`, `AuthContext`, `ProtectedRoute`, 3 Layout (`PublicLayout`, `StaffLayout`, `AdminLayout`), 4 trang lỗi (`401/403/404/500`) & `/design-system` trên nhánh `feat/FE-01-design-system-and-layouts` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-15 | `FE-02` | Tạo `authService.ts` (Mock FE, `snake_case`), 4 trang Auth split-screen (`/login`, `/register`, `/forgot-password`, `/reset-password`), `/profile` (cập nhật hồ sơ + đổi mật khẩu), `/notifications` (đọc từng mục/tất cả, tự ẩn badge khi = 0) & sửa lỗi lồng `BrowserRouter` trên nhánh `feat/FE-02-auth-and-account` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-03.1` | Tạo `bookingService.ts` (mock 5 sân S1–S5, bảng giá, sinh lịch 14 ngày & `court_slots` tất định, gợi ý giờ trống), `CourtFloorPlan.tsx` (sơ đồ 5 sân SVG trực tiếp) và `HomePage.tsx` (Hero, 4 chip giờ trống gần nhất, Bảng giá, Quy trình 5 bước, 6 Chính sách) trên nhánh `feat/FE-03.1-home-and-booking-service` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-03.2` | Tạo `BookingDaySlider.tsx` (slider 14 ngày `< >`, màu chọn sáng xanh nhạt `#EEF6F1`), `BookingSummaryTicket.tsx` (vé tạm tính `.ticket-cut`, cảnh báo mốc 120p `BR19/60`, mobile sticky bar) và `BookingPage.tsx` (lưới 5×18 desktop + lưới dọc mobile, vạch giờ hiện tại, đổi ngày reset `BR51`, modal giữ chỗ 15p `BR15`) trên nhánh `feat/FE-03.2-booking-grid` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-04.1` | Mở rộng `bookingService.ts` (mock 7 đơn + hàm hủy), tạo `CancelBookingModal.tsx` (hủy toàn bộ đơn `CONFIRMED` nhập STK hoàn 100%, hạn 24h `BR19/32/60`) và `MyBookingsPage.tsx` (`/my-bookings`, 4 tab lọc đồng bộ `?status=`) trên nhánh `feat/FE-04.1-my-bookings-and-cancel-modal` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-04.2` | Tạo `VietQrCard.tsx` (VietQR SVG + chép nhanh), `BookingSideTicket.tsx` (`.ticket-cut`) và `BookingDetailPage.tsx` (`/bookings/:id`: stepper 4 bước, đếm ngược 15p realtime `BR15`, gửi mã GD + upload ảnh biên lai ≤5MB, hủy chưa CK `BR39`, trạng thái `PENDING_VERIFICATION` `BR49` & `CONFIRMED` + `CancelBookingModal`) trên nhánh `feat/FE-04.2-booking-detail-payment` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-05.1` | Tạo `staffService.ts` (DTO `snake_case` & mock store dùng chung cho Cổng Nhân viên) và `StaffDashboardPage.tsx` (`/staff/dashboard`: 4 KPI cảnh báo quá 30p/hạn 24h `BR49/32`, timeline 5 sân `13:00–23:00`, hàng đợi ưu tiên) trên nhánh `feat/FE-05.1-staff-dashboard` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-05.2` | Tạo `StaffBookingsPage.tsx` (`/staff/bookings`: lọc tìm kiếm/trạng thái/nguồn đồng bộ URL, bảng `overflow-x-auto`, modal hủy thay khách `BR19/20/34`) và `StaffWalkinBookingPage.tsx` (`/staff/bookings/new`: đặt hộ vãng lai/thành viên `BR24`, lưới chọn sân + vé tạm tính `.ticket-cut`) trên nhánh `feat/FE-05.2-staff-bookings-walkin` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-06.1` | Tạo `StaffPaymentVerifyPage.tsx` (`/staff/payments`: hàng đợi ưu tiên quá 30p/gần giờ sân `BR49`, khung biên lai riêng tư, form gộp 4 kết quả Đủ/Thiếu `BR43,59`/Thừa `BR37`/Muộn `BR42`) trên nhánh `feat/FE-06.1-staff-payment-verify` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-06.2` | Tạo `StaffCheckInPage.tsx` (`/staff/check-in`: nhóm lượt `booking_details` theo khung giờ, 4 bộ lọc nhanh động, thao tác Check-in / Check-out `BR62` / No-show `BR25,33`, chặn Check-in khi chưa xác minh `BR49`) trên nhánh `feat/FE-06.2-staff-checkin` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-07.1` | Tạo `StaffRefundsPage.tsx` (`/staff/refunds`: đếm ngược hạn 24h `BR32`, bộ lọc trạng thái, thanh tiến độ 3 bước, modal nhập STK thay khách vãng lai `BR63`, Claim nguyên tử và modal xác nhận mã GD hoàn tiền `BR47`) trên nhánh `feat/FE-07.1-staff-refunds` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-07.2` | Tạo `StaffMaintenancesPage.tsx` (`/staff/maintenances`: danh sách lịch bảo trì + nút hủy mở lại `AVAILABLE`, form tạo lịch mới có validate inline và chặn trùng đơn hiệu lực `BR30`) trên nhánh `feat/FE-07.2-staff-maintenances` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-08.1` | Tạo `adminService.ts` (DTO `snake_case` & mock dùng chung cho Cổng Admin), `AdminCourtsPage.tsx` (`/admin/courts`: quản lý sân S1–S5+, modal thêm sân, bật/tạm ngưng & giờ hoạt động 7 ngày) và `AdminPricesPage.tsx` (`/admin/prices`: quy tắc giá, modal sửa giá `BR58`, thanh kiểm tra độ phủ 18 khung giờ `BR27`) trên nhánh `feat/FE-08.1-admin-courts-prices` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-08.2` | Tạo `AdminIncidentsPage.tsx` (`/admin/incidents`: chọn sân/khung giờ, xem trước lượt ảnh hưởng kể cả `IN_USE`, hủy 1 phần + hoàn 100% `BR38/45/61`) và `AdminUsersPage.tsx` (`/admin/users`: lọc đồng bộ URL, khóa/mở TK thu hồi session, modal tạo Staff) trên nhánh `feat/FE-08.2-admin-incidents-users` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |
| 2026-12-16 | `FE-08.3` | Tạo `AdminReportsPage.tsx` (`/admin/reports`: 4 KPI tài chính, biểu đồ doanh thu thu/ròng/hoàn 7 ngày có tooltip, hiệu suất 5 sân & xuất CSV thật) và `AdminAuditLogsPage.tsx` (`/admin/audit-logs`: lọc đồng bộ URL & modal diff `old_data / new_data`), gỡ toàn bộ `PlaceholderPage` trên nhánh `feat/FE-08.3-admin-reports-audit` | `cd frontend && npm run build` (`tsc --noEmit && vite build`) PASS |

---

## 4. Mẫu ghi chép (Agent sao chép khi hoàn thành task)
```markdown
| YYYY-MM-DD | BE-01 | Hoàn thành auth/session cookie lõi + middleware RBAC | `go vet` PASS, `go test ./internal/auth/...` PASS (10/10) |
```
