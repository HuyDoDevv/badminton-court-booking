# 08. CHUẨN CODE, BẢO MẬT, GIAO DIỆN & QUY TRÌNH VERIFICATION

## 1. Chuẩn Code Backend (Go + Gin + GORM — theo cấu trúc `project-mini-e-commerce`)
* **Cấu trúc phân lớp rõ ràng dưới `backend/internal/`:**
  * `app/` (`app.go`, `<domain>_module.go`): wiring `ModuleContext` (`Config`, `DB`, `TxManager`) và đăng ký module.
  * `config/`, `db/` (`connection.go`, `tx_manager.go`), `middleware/` (`trace_middleware.go`, `recovery_middleware.go`, `auth_middleware.go`).
  * `models/` (**quy ước 1 bảng = 1 file model**, vd `role.go`, `user.go`, `user_session.go`), `dto/v1/`, `repository/` (`interfaces.go` + **1 thực thể = 1 file repository**), `service/v1/` (`interfaces.go`, `<domain>_service.go`), `handler/v1/`, `routes/` (`routes.go`, `v1/<domain>_routes.go`).
  * `validation/` (`HandleValidationErrors` trả lỗi chi tiết từng field `snake_case` tiếng Việt) & `utils/` (`response.go` với `AppError`, `ResponseSuccess`, `ResponseError`, `ResponseValidator`; `helper.go`; `pagination.go`).
* **Handler mỏng:** Chỉ parse path/query/body, validate input cơ bản, lấy `actor` từ context, gọi `Service`, ánh xạ domain error sang HTTP status + JSON error chuẩn.
* **Error handling:** Định nghĩa sentinel/typed domain errors (`ErrSlotConflict`, `ErrPriceChanged`, `ErrForbidden`, ...); wrap lỗi bằng `fmt.Errorf("...: %w", err)`; không nuốt lỗi (`_ = ...`).
* **SQL an toàn:** Tuyệt đối dùng tham số binding của GORM (`Where("email = ?", email)`), **không bao giờ** nối chuỗi input vào SQL.
* **Transaction & Concurrency:** Mọi thao tác thay đổi nhiều bảng phải nằm trong `txManager.WithinTransaction(ctx, ...)`. Khi khóa nhiều `court_slots`, luôn `ORDER BY id ASC` trước khi `FOR UPDATE` để tránh deadlock.
* **Tiền tệ & Thời gian:** Dùng `int64` cho VNĐ; thời gian đọc qua hàm `clock.Now()` (tiêm vào Service để dễ viết unit test mốc 15p / 60p / 120p / 30p giờ hỗ trợ `05:00–23:00`).

## 2. Chuẩn Code & UI Frontend (React + TypeScript + Tailwind CSS)
* **TypeScript chặt & đồng bộ Contract BE ↔ FE:** Khai báo type khớp 1-1 với DTO Backend trong `src/types/`; hạn chế `any`. **100% trường JSON payload dùng `snake_case`** (khớp `docs/05_API_CONTRACT.md`); khi BE thay đổi field JSON bắt buộc cập nhật `docs/05_API_CONTRACT.md` trước khi code FE.
* **Đồng bộ giao diện quản trị (Visual Reference):**
  * Các trang `Staff` và `Admin` dùng full chiều rộng vùng nội dung (`min-w-0` trên container chính) với padding responsive đồng nhất (`p-4 md:p-6`), tiêu đề trang + thanh action ở trên cùng, card/panel bo góc gọn nhẹ (`rounded-xl border border-slate-200 bg-white`).
  * Bảng dữ liệu rộng trên mobile **bắt buộc bọc trong `overflow-x-auto`** để cuộn ngang bên trong panel, không bao giờ làm tràn ngang cả trang.
  * Modal form tập trung dùng `max-w-lg` hoặc `max-w-2xl`.
* **Danh sách chuẩn (`bookings`, `users`, `refunds`, `audit-logs`):**
  * Hỗ trợ `search`, `status`, `sort`, `order`, `page`, `limit` phía **server**, giữ đồng bộ query string trên URL; ô tìm kiếm có nút Tìm + debounce nhẹ (~300ms).
* **Phản hồi & Xử lý lỗi:**
  * Dùng **Toast dùng chung** (hiển thị tối đa **3** thông báo, tự ẩn sau 4–5 giây, có nút đóng) cho thao tác thành công/cảnh báo/lỗi chung.
  * Lỗi validate field hiển thị **inline** ngay dưới ô nhập.
  * Có trang lỗi riêng biệt, gọn gàng cho `401`, `403`, `404`, `500` (không dính sidebar quản trị).

## 3. Chuẩn Bảo mật tối thiểu
* Không lưu mật khẩu thuần; băm bằng `bcrypt` (`DefaultCost`).
* Cookie session `sid` bắt buộc `HttpOnly: true`, `SameSite: Lax`, `Path: /` (DB lưu `SHA-256(token)`).
* Không trả `password_hash`, `token_hash` hoặc đường dẫn file nội bộ ra API JSON.
* Mọi file upload ảnh biên lai kiểm tra MIME type (`image/jpeg`, `image/png`, `image/webp`) và giới hạn dung lượng (≤ 5MB), lưu tên file ngẫu nhiên ngoài thư mục public.
* Không commit `.env`, mật khẩu thật hay khóa bí mật lên Git.

## 4. Quy trình ngắn cho 4 loại công việc (Branch mặc định: `develop`, Release: `main`)
* **Feature mới (`feat/<TASK-ID>-<mo-ta>` từ `develop`):** Đọc `PRODUCT_VISION.md` + `docs/PROGRESS.md` → Lên Plan 6 mục (kèm tên nhánh dự kiến) → Chờ `Approve` → Code + Unit test trên nhánh `feat/...` → Verify → Cập nhật `docs/PROGRESS.md` & `docs/07_IMPLEMENTATION_CHECKLIST.md` (chỉ merge vào `develop` khi user duyệt).
* **Bugfix (`fix/<mo-ta>` từ `develop`):** Tái hiện lỗi hoặc viết test fail trước → Nêu nguyên nhân gốc + Plan sửa ngắn gọn → Chờ `Approve` → Sửa đúng phạm vi → Chạy test chứng minh pass → Ghi chú vào `docs/PROGRESS.md`.
* **Hotfix (`hotfix/<mo-ta>` từ `main`):** Chỉ dùng cho lỗi khẩn cấp trên bản `main` → Plan → `Approve` → Vá gọn & Verify → User duyệt merge lại cả `main` và `develop`.
* **Refactor (`refactor/<mo-ta>` từ `develop`):** Chỉ refactor trong phạm vi được yêu cầu, **không đổi behavior/API contract** → Verify toàn bộ test cũ vẫn PASS.

## 5. Quy tắc Verification bắt buộc & Lệnh `Makefile`
* Không bao giờ báo "đã xong" khi chưa chạy kiểm tra tương ứng (hoặc dùng `make verify` sau khi có `Makefile` ở `INFRA-01`):
  * Chạm Backend: `cd backend && go vet ./... && go test ./...`
  * Chạm Frontend: `cd frontend && npm run build`
  * Chạm DB/Concurrency: `cd backend && go test -tags=integration ./tests/...`
  * Reset DB sạch khi test local: `make db-reset` (chạy `migrate down` → `migrate up` → `cmd/seed`; không mở endpoint `/seed` công khai).
* Nếu môi trường chưa bật Docker/PostgreSQL nên chưa chạy được integration test, phải ghi rõ **`SKIPPED (chưa bật PostgreSQL)`** trong báo cáo kết quả — tuyệt đối không nói suông là đã test qua.
