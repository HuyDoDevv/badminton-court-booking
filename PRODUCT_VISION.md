# PRODUCT_VISION.md — Phạm vi Sản phẩm & Active Milestone

## 1. Nguồn sự thật ưu tiên cho việc tạo Task
`PRODUCT_VISION.md` là **nguồn sự thật ưu tiên hàng đầu** về phạm vi sản phẩm, milestone đang mở và điều kiện nghiệm thu.
Trước khi lên Plan cho bất kỳ task nào, Coding Agent bắt buộc:
1. Kiểm tra task có nằm trong **Active Milestone** bên dưới hay không.
2. Ghi rõ mục `Vision alignment` trong Plan (Milestone, Kết quả người dùng nhận được, Ranh giới Out-of-scope).
3. **Không tự ý mở rộng** sang Later Roadmap khi Active Milestone chưa đạt Definition of Done (trừ khi user yêu cầu đổi milestone rõ ràng).

---

## 2. Active Milestone: `M01 — Hạ tầng, Cơ sở dữ liệu & Xác thực`

### Goal
Thiết lập nền tảng chạy local hoàn chỉnh (PostgreSQL 17 + Mailpit + 22 bảng + dữ liệu Seed) và hoàn thiện luồng Xác thực / Phân quyền / Hồ sơ End-to-End cho cả Backend và Frontend.

### In Scope
* `INFRA-01`: `docker-compose.yml` (`postgres:17-alpine`, `axllent/mailpit`) & `.env.example`.
* `INFRA-02`: Khung `backend/` (`go.mod`, `config`, `database` + `TransactionManager`), chạy migration `000001_init.up.sql`, viết `cmd/seed` idempotent (3 roles, 5 sân, 7 giờ hoạt động, 18 time_slots, giá mẫu, 11 settings, 720 `court_slots`, 3 tài khoản mẫu Admin/Staff/Customer).
* `INFRA-03`: Khung `frontend/` (Vite + React + TS + Tailwind + Axios + React Router + proxy `/api → localhost:8080`).
* `BE-01`: Middleware (`AuthSession`, `RequireRole`, `RequestID`, JSON error) + `auth`/`user`/`mailer` (Đăng ký, Đăng nhập Session Cookie 24h/idle 2h, Đăng xuất, `/me`, Hồ sơ, Đổi MK, Quên/Đặt lại MK 15p dùng 1 lần + thu hồi phiên cũ).
* `FE-01`: `AuthContext`, Axios client, `ProtectedRoute`, 3 Layout (`Public`/`Staff`/`Admin`), Toast dùng chung (tối đa 3), `StatusBadge`, trang lỗi `401/403/404/500`.
* `FE-02`: Các trang `/login`, `/register`, `/forgot-password`, `/reset-password`, `/profile`.

### Out of Scope (KHÔNG làm trong M01)
* Quản lý sân/giá/giờ hoạt động, lưới đặt sân, đặt hộ, thanh toán, đối soát, hủy/hoàn tiền, check-in/out, bảo trì, sự cố, báo cáo, scheduler.

### Definition of Done (M01)
1. `docker compose up -d` khởi chạy thành công PostgreSQL 17 và Mailpit.
2. Migration `000001_init.up.sql` tạo đủ 22 bảng, 40 FK và `cmd/seed` chạy lại nhiều lần không lỗi.
3. Khách đăng ký mới tạo đúng `Customer` (`role_id = 1`), đăng nhập nhận HttpOnly Cookie `sid`, truy cập `/me` hợp lệ, đăng xuất thu hồi phiên trong `user_sessions`.
4. Quên mật khẩu gửi email về Mailpit, đặt lại mật khẩu tiêu thụ token 1 lần và thu hồi toàn bộ phiên cũ.
5. Truy cập route bảo vệ khi chưa đăng nhập → `401`, sai Role → `403`.
6. `go vet ./...`, `go test ./...` và `npm run build` đều PASS.

---

## 3. Later Roadmap (Chỉ mở khi hoàn thành Milestone trước đó)

| Thứ tự | Milestone | Pha | Các Task thuộc Milestone (tách BE / FE) |
| :---: | :--- | :---: | :--- |
| 2 | `M02 — Sân, Giá, Giờ hoạt động & Tra cứu lịch trống` | P1 | `BE-02`, `BE-03`, `FE-03` (phần tra cứu), `FE-10` |
| 3 | `M03 — Đặt sân nguyên tử, Đặt hộ & Giữ chỗ 15 phút` | P1 | `BE-04`, `BE-05`, `BE-07`, `FE-03` (tạo đơn), `FE-05` |
| 4 | `M04 — Thanh toán chuyển khoản & Xác minh chuẩn` | P1 | `BE-06`, `FE-04` (thanh toán), `FE-06` |
| 5 | `M05 — Hủy đơn, Hoàn tiền, Check-in/out & Bảo trì` | P1 | `BE-08`, `BE-09`, `BE-10`, `BE-11`, `FE-04` (hủy), `FE-07`, `FE-08` |
| 6 | `M06 — Thông báo, Quản trị User, Báo cáo & Audit Log` | P1 | `BE-12`, `FE-09`, `FE-11` |
| 7 | `M07 — Nâng cao: Đối soát, Sự cố 1 phần, Cảnh báo 30p & Test DB` | P2 | `BE-13`, `BE-14`, `BE-15`, `FE-12`, `FE-13` |

---

## 4. Task Quality Gate
Mọi Plan trước khi implement phải nhỏ gọn, tự kiểm chứng được và nêu rõ:
* `Vision alignment` (thuộc Active Milestone nào)
* Quy tắc nghiệp vụ (`BRxx`) & quyền truy cập (`Role`) áp dụng
* Ranh giới `In-scope` / `Out-of-scope`
* Danh sách file tạo/sửa cụ thể
* Acceptance Criteria & lệnh Verification cụ thể
