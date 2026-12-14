# PRODUCT_VISION.md — Phạm vi Sản phẩm, MVP & Active Milestone

## 1. Nguồn sự thật ưu tiên cho việc tạo Task
`PRODUCT_VISION.md` là **nguồn sự thật ưu tiên hàng đầu** về phạm vi sản phẩm, ranh giới **Pha 1 (MVP)** vs. **Pha 2 (Mở rộng)** và milestone đang mở.
Trước khi lên Plan cho bất kỳ task nào, Coding Agent bắt buộc:
1. Kiểm tra task có nằm trong **Active Milestone** bên dưới hay không.
2. Ghi rõ mục `Vision alignment` trong Plan (Milestone, Kết quả người dùng nhận được, Ranh giới Out-of-scope).
3. **Không tự ý mở rộng** sang Later Roadmap khi Active Milestone chưa hoàn thành (trừ khi user yêu cầu đổi milestone rõ ràng).

---

## 2. Active Milestone: `M01 — Hạ tầng, Cơ sở dữ liệu & Auth lõi (MVP)`

### Goal
Thiết lập nền tảng chạy local hoàn chỉnh (Docker PostgreSQL 17 + Mailpit + `Makefile` + `SETUP_GUIDE.md` + 22 bảng + Seed) và hoàn thiện luồng Đăng ký / Đăng nhập / Phân quyền / Hồ sơ lõi cho cả Backend và Frontend.

### In Scope
* `INFRA-01`: `docker-compose.yml` (`postgres:17-alpine`, `axllent/mailpit`), `.env.example` và `Makefile` (`up`, `down`, `migrate-up`, `seed`, `db-reset`, `verify`).
* `INFRA-02`: Khung `backend/` (`go.mod`, `config`, `database` + `TransactionManager`), chạy `000001_init.up.sql`, viết `cmd/seed` idempotent (3 roles, 5 sân, 7 giờ, 18 time_slots, giá mẫu, 11 settings, 720 `court_slots`, 3 user mẫu).
* `INFRA-03`: Khung `frontend/` (Vite + React + TS + Tailwind + Axios + React Router + proxy `/api → localhost:8080`) & tạo `SETUP_GUIDE.md`.
* `BE-01`: Middleware (`AuthSession`, `RequireRole`, `RequestID`, JSON error) + `auth`/`user` lõi: Đăng ký (`Customer`), Đăng nhập (Session Cookie 24h/idle 2h), Đăng xuất, `/me`, Hồ sơ, Đổi mật khẩu.
* `FE-01`: `AuthContext`, Axios client, `ProtectedRoute`, 3 Layout (`Public`/`Staff`/`Admin`), Toast dùng chung (tối đa 3), `StatusBadge`, trang lỗi `401/403/404/500`.
* `FE-02`: Các trang `/login`, `/register`, `/profile`.

### Out of Scope (KHÔNG làm trong M01)
* Quên/đặt lại mật khẩu qua Email Mailpit (đẩy sang Pha 2 – `BE-01b`, `FE-02b`).
* Sân/giá/giờ hoạt động, lưới đặt sân, đặt hộ, thanh toán, đối soát, hủy/hoàn tiền, check-in/out, bảo trì, sự cố, báo cáo, scheduler.

### Definition of Done (M01)
1. `make up`, `make migrate-up`, `make seed`, `make db-reset` chạy thành công không lỗi.
2. Đăng ký tạo đúng `Customer` (`role_id = 1`), đăng nhập nhận HttpOnly Cookie `sid`, `/me` trả đúng user/role, đăng xuất thu hồi phiên trong `user_sessions`.
3. Route bảo vệ trả `401` khi chưa đăng nhập và `403` khi sai Role.
4. `make verify` (`go vet ./...`, `go test ./...`, `npm run build`) đều PASS.

---

## 3. Lộ trình tổng thể — Tách rạch ròi Pha 1 (MVP) & Pha 2 (Mở rộng)

### 🟢 PHA 1 — MVP (Làm trước để có hệ thống đặt sân chạy trọn vòng đời)
| Thứ tự | Milestone | Các Task thuộc Milestone (tách riêng `INFRA` / `BE` / `FE`) |
| :---: | :--- | :--- |
| **1 (Active)** | `M01 — Hạ tầng, DB & Auth lõi` | `INFRA-01`, `INFRA-02`, `INFRA-03`, `BE-01`, `FE-01`, `FE-02` |
| **2** | `M02 — Sân, Giá, Giờ hoạt động & Tra cứu lịch trống` | `BE-02`, `BE-03`, `FE-03` *(lưới tra cứu)*, `FE-10` |
| **3** | `M03 — Đặt sân nguyên tử, Đặt hộ & Giữ chỗ 15p` | `BE-04`, `BE-05`, `BE-07`, `FE-03` *(tạo đơn)*, `FE-05` |
| **4** | `M04 — Thanh toán chuyển khoản & Xác minh đủ tiền` | `BE-06`, `FE-04` *(thanh toán)*, `FE-06` |
| **5** | `M05 — Hủy đơn, Hoàn tiền cơ bản, Check-in/out & Bảo trì` | `BE-08`, `BE-09`, `BE-10`, `BE-11`, `FE-04` *(hủy)*, `FE-07`, `FE-08` |

### 🔵 PHA 2 — MỞ RỘNG (Làm sau khi Pha 1 MVP hoàn thiện)
| Thứ tự | Milestone | Các Task thuộc Milestone |
| :---: | :--- | :--- |
| **6** | `M06 — Quên mật khẩu Email, Thông báo web & Quản trị/Báo cáo` | `BE-01b`, `FE-02b`, `BE-12a`, `FE-09`, `BE-12b`, `FE-11` |
| **7** | `M07 — Đối soát ngoại lệ, Hủy sự cố 1 phần & Cảnh báo 30p` | `BE-13`, `FE-12`, `BE-14`, `FE-13`, `BE-15a` |
| **8** | `M08 — Integration Tests DB (`DBT01–DBT22`), Đóng gói & Demo (Bước 12)` | `BE-15b`, `REL-01`, `REL-02`, `REL-03` |

---

## 4. Task Quality Gate
Mọi Plan trước khi implement phải nhỏ gọn, tự kiểm chứng được và nêu rõ:
* `Vision alignment` (thuộc Active Milestone nào, Pha 1 MVP hay Pha 2 Mở rộng)
* Quy tắc nghiệp vụ (`BRxx`) & quyền truy cập (`Role`) áp dụng
* Ranh giới `In-scope` / `Out-of-scope`
* Tên nhánh dự kiến tách từ `develop` & danh sách file `[NEW]`/`[MOD]`
* Acceptance Criteria & lệnh Verification cụ thể
