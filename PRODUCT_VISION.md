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
* `INFRA-01` ✅, `INFRA-02` ✅, `INFRA-03` ✅ (đã hoàn thành toàn bộ hạ tầng).
* `BE-01.1`: Model (`User`, `Role`, `UserSession`) + Repository + API Đăng ký (`POST /auth/register`, `CUSTOMER`, `bcrypt`).
* `BE-01.2`: API Đăng nhập / Đăng xuất (Session Cookie `sid` 24h/idle 2h) + Middleware `AuthSession` & `RequireRole`.
* `BE-01.3`: API Hồ sơ & Đổi mật khẩu (`GET /me`, `PATCH /me`, `POST /me/change-password`).
* `FE-01.1`: `AuthContext`, `ProtectedRoute`, `ToastProvider` (tối đa 3), `StatusBadge`, trang lỗi `401/403/404/500`.
* `FE-01.2`: 3 Layout chuẩn (`PublicLayout`, `StaffLayout`, `AdminLayout`).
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
| **1 (Active)** | `M01 — Hạ tầng, DB & Auth lõi` | `INFRA-01..03` ✅, `BE-01.1`, `BE-01.2`, `BE-01.3`, `FE-01.1`, `FE-01.2`, `FE-02` |
| **2** | `M02 — Sân, Giá, Giờ hoạt động & Tra cứu lịch trống` | `BE-02.1`, `BE-02.2`, `BE-03`, `FE-03.1`, `FE-10.1`, `FE-10.2` |
| **3** | `M03 — Đặt sân nguyên tử, Đặt hộ & Giữ chỗ 15p` | `BE-04.1`, `BE-04.2`, `BE-05`, `BE-07`, `FE-03.2`, `FE-05.1`, `FE-05.2` |
| **4** | `M04 — Thanh toán chuyển khoản & Xác minh đủ tiền` | `BE-06.1`, `BE-06.2`, `FE-04.1`, `FE-06` |
| **5** | `M05 — Hủy đơn, Hoàn tiền cơ bản, Check-in/out & Bảo trì` | `BE-08`, `BE-09`, `BE-10`, `BE-11`, `FE-04.2`, `FE-07`, `FE-08.1`, `FE-08.2` |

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
