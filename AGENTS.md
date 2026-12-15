# AGENTS.md — Hướng dẫn cho Coding Agent

Đây là **entry point bắt buộc** cho mọi coding agent làm việc trong repository này (được tự động kích hoạt kèm `.agents/rules/00-mandatory-workflow.md` ở mọi đoạn chat mới). Giữ file này đồng bộ với `PRODUCT_VISION.md`, `docs/PROGRESS.md` và thư mục `docs/`.

> **CỔNG BẮT BUỘC (Áp dụng cho cả đoạn chat mới):** Trước khi lên Plan hoặc sửa bất kỳ file code nào, Agent **phải đọc đủ danh sách ở Mục 2**, liệt kê mục `Nguồn đã đối chiếu` trong Plan, tuân thủ **PR Size Cap (~200–450 dòng, vượt ~500 dòng bắt buộc chẻ Sub-task `.1`, `.2`)**, chờ user `Approve`, chạy `make verify`, và đóng đủ 3 file (`docs/07_IMPLEMENTATION_CHECKLIST.md`, `docs/PROGRESS.md`, `docs/RESULT.md`).

---

## 1. Mission & Stack chính thức
Xây dựng **Hệ thống đặt sân cầu lông trực tuyến** (*Online Badminton Court Booking System*) cho **01 cơ sở kinh doanh** (khởi tạo 5 sân, Admin thêm sân mới) theo stack đã chốt:
* **Frontend:** `ReactJS + TypeScript + Tailwind CSS` (Vite, React Router, Axios, Recharts)
* **Backend:** `Go + Gin + GORM` — kiến trúc **Modular Monolith** (`Handler → Service → Repository Interface → PostgreSQL`)
* **Database:** `PostgreSQL 17` (22 bảng, 40 khóa ngoại, `golang-migrate` SQL thuần — không dùng `AutoMigrate`)
* **Hạ tầng Dev:** `Docker Compose` (`postgres:17-alpine` + `axllent/mailpit`)

**Cấm tuyệt đối:** Tự ý đổi stack (vd đổi Session Cookie sang JWT, đổi PostgreSQL sang DB khác) hoặc thêm tính năng ngoài phạm vi (nhiều cơ sở, giải đấu, tìm bạn chơi, bán phụ kiện/nước, kho, lương, app mobile riêng, đặt cố định hằng tuần, đổi lịch trực tiếp, tích hợp API ngân hàng).

---

## 2. Required Reading (Thứ tự đọc bắt buộc trước khi lên Plan hoặc sửa code)
1. `PRODUCT_VISION.md` — Kiểm tra **Active Milestone**, *In scope / Out of scope* và *Definition of Done*.
2. `docs/PROGRESS.md` — Đọc trạng thái thực tế đã hoàn thành ở các phiên trước.
3. `docs/07_IMPLEMENTATION_CHECKLIST.md` — Xác định đúng Task ID (`INFRA-xx` / `BE-xx` / `FE-xx`) và phụ thuộc.
4. `docs/08_CODING_UI_AND_TESTING_STANDARDS.md` — Chuẩn code Go/React, bảo mật, UI và Verification.
5. Các file đặc tả liên quan trong `docs/`:
   * Làm **Backend**: đọc `docs/02_BUSINESS_RULES_AND_FLOWS.md`, `docs/03_TECH_STACK_AND_ARCHITECTURE.md`, `docs/04_DATABASE_AND_SEED.md`, `docs/05_API_CONTRACT.md` và `backend/migrations/000001_init.up.sql`.
   * Làm **Frontend**: đọc `docs/05_API_CONTRACT.md` và `docs/06_UI_UX_AND_SCREENS.md`.

---

## 3. Quy trình làm việc bắt buộc (Spec-Kit 5 bước)

**KHÔNG BAO GIỜ tự ý viết/sửa code ngay khi user chọn Task mà chưa có Plan được duyệt** (trừ khi user yêu cầu rõ bỏ qua bước Plan cho một chỉnh sửa nhỏ).

1. **Chọn đúng 1 Task nhỏ** (`INFRA-xx`, `BE-xx` hoặc `FE-xx`) nằm trong **Active Milestone** của `PRODUCT_VISION.md`.
2. **Trình bày bản PLAN (chưa sửa file code nào)** gồm đủ 7 mục:
   * **Task ID & Milestone** (`Vision alignment`)
   * **Mục tiêu & Quy tắc nghiệp vụ áp dụng** (trích đúng mã `BRxx` liên quan)
   * **Ngoài phạm vi task này** (liệt kê rõ những gì *không* đụng tới)
   * **Kỳ vọng / Acceptance Criteria** (đo kiểm được)
   * **Danh sách file dự kiến `[NEW]` / `[MOD]` & Ước lượng quy mô** (số file + số dòng code)
   * **Kế hoạch Verification** (lệnh test/build sẽ chạy)
   * **Quy tắc giới hạn kích thước PR (Size Cap — chống PR phình to khó review):**
     * Mỗi Plan/PR hướng tới **`~200–450` dòng code mới** (tối đa `~6–8` file logic). Nếu vượt ngưỡng `~500` dòng, **bắt buộc tự động đề xuất chẻ thành Sub-task** (`BE-01.1`, `BE-01.2`, ...) theo lát cắt dọc nhỏ ngay trong Plan trước khi user `Approve`.
     * **Không bao giờ chẻ PR làm gãy biên dịch:** Mọi PR đều phải `make verify` (`go vet` + `go build` / `npm run build`) **PASS** độc lập. Khi `Service A` cần `Service B`: ưu tiên làm `Service B` trước (**Dependency-First**), hoặc dùng **`Interface` + `No-op Stub`** trong `internal/service/v1/interfaces.go` & `internal/app/` rồi cắm implementation thật ở PR sau; không cắt ngang làm vỡ build.
3. **Chờ user gõ `Approve`** (hoặc chỉnh Plan theo góp ý của user).
4. **Implement & Verify:** Chỉ sửa đúng các file trong Plan đã duyệt; chạy đầy đủ lệnh Verification trước khi báo xong.
5. **Báo cáo Kết quả thực tế & Cập nhật `docs/PROGRESS.md` + `docs/RESULT.md`:**
   * Đối chiếu từng mục **Kỳ vọng vs. Kết quả thực tế**.
   * Ghi rõ lệnh test nào **PASS**, phần nào **bị bỏ qua (SKIPPED)** kèm lý do (vd chưa bật Docker).
   * Đánh dấu `[x]` trong `docs/07_IMPLEMENTATION_CHECKLIST.md`, ghi nhật ký vào `docs/PROGRESS.md`, và **bắt buộc ghi mục nghiệm thu chi tiết (kết quả đạt được + các bước test thực tế) vào `docs/RESULT.md`** *(file local đã nằm trong `.gitignore`, tuyệt đối không `git add -f`)*.

---

## 4. Working Rules (Bất biến nghiệp vụ & kỹ thuật)
* **Phân tầng Go:** `Handler` mỏng (chỉ bind/validate DTO & trả JSON); 100% nghiệp vụ nằm ở `Service`; truy vấn DB qua `Repository Interface`; dùng `TransactionManager.WithinTransaction` cho mọi thao tác nhiều bước.
* **Chống trùng lịch nguyên tử:** Mọi thao tác giữ chỗ / đặt hộ / bảo trì / hủy sự cố đều khóa `court_slots` theo thứ tự `id ASC` bằng `SELECT ... FOR UPDATE` trong cùng transaction + dựa trên Partial Unique Index `uq_active_booking_detail_slot`.
* **Tiền tệ & Thời gian:** Tiền dùng `int64` / `BIGINT` (VNĐ, không dùng `float`); Backend tự tính lại giá từ DB. Múi giờ chuẩn: `Asia/Ho_Chi_Minh`.
* **Thanh toán & Đối soát:** `payment_submissions` chỉ là khai báo, `payment_transactions` mới là tiền thực nhận. Toàn bộ logic `payment_reconciliations` nằm ở **Backend** (`backend/internal/payment/`); Frontend gộp form chọn kết quả vào `PaymentVerify` (`/staff/payments`), không tách trang `Reconcile` riêng.
* **Bảo mật & Dữ liệu:** Không lưu mật khẩu thuần; không nối chuỗi SQL; không commit `.env`/secret; kiểm tra Session + RBAC + quyền sở hữu ở máy chủ; không xóa cứng dữ liệu nghiệp vụ đã phát sinh (ghi `audit_logs` cho thao tác nhạy cảm).
* **Kỷ luật sửa đổi:** Không sửa hoặc hoàn tác các thay đổi không liên quan của user; không tạo task mới ngoài Active Milestone.

---

## 5. Quy tắc Git, Branching Strategy & An toàn mã nguồn (Bắt buộc)

### Mô hình nhánh (Git Flow gọn: `develop` mặc định, `main` để release)
* **`develop` (Default branch):** Nhánh phát triển chính. Mọi nhánh `feat/`, `fix/`, `refactor/`, `docs/` đều **tách ra từ `develop`** và **merge ngược về `develop`** sau khi verify.
* **`main` (Release branch):** Nhánh cuối cùng chỉ dùng để **merge từ `develop`** khi chốt bản hoàn chỉnh/giao nộp, hoặc tách nhánh **`hotfix/`** khi cần vá lỗi khẩn cấp (sau đó merge lại cả `main` và `develop`).
* **Quy ước đặt tên nhánh:**
  * `feat/<TASK-ID>-<mo-ta>` *(từ `develop`)* — vd: `feat/INFRA-01-docker-setup`, `feat/BE-01-auth-session`, `feat/FE-03-booking-grid`
  * `fix/<mo-ta>` *(từ `develop`)* — sửa lỗi trong quá trình phát triển/kiểm thử
  * `hotfix/<mo-ta>` *(từ `main`)* — vá lỗi khẩn cấp trên bản ở `main`
  * `refactor/<mo-ta>` *(từ `develop`)* — tái cấu trúc không đổi nghiệp vụ
  * `docs/<mo-ta>` *(từ `develop`)* — cập nhật tài liệu, ERD, `PROGRESS.md`
* **Quy ước Commit Message (Conventional Commits):** `<type>(<scope>): <mô tả ngắn>` (vd: `feat(BE-01): add session cookie auth`, `fix(payment): cap top-up deadline (BR59)`, `hotfix(auth): fix cookie SameSite`).

### Các điều cấm cứng
* **Cấm tự ý `git push`:** Tuyệt đối không tự chạy `git push` lên bất kỳ remote/branch nào nếu user chưa yêu cầu rõ ràng.
* **Cấm tuyệt đối Force Push & viết lại lịch sử:** Không bao giờ chạy `git push --force`, `git push -f`, `git push --force-with-lease`, `git rebase` hoặc `git commit --amend` lên nhánh `main`, `develop` hay commit đã push.
* **Bảo vệ `main` và `develop`:** Không tự ý commit trực tiếp, merge hoặc xóa `main`/`develop`; mọi thao tác đổi nhánh/merge phải có xác nhận của user (Plan phải ghi rõ tên nhánh dự kiến).
* **Cấm lệnh phá hủy dữ liệu cục bộ:** Không tự ý chạy `git reset --hard`, `git checkout -- .`, `git restore .`, `git clean -fd`, `git branch -D` khi chưa được user đồng ý.
* **Chỉ `git commit` khi được yêu cầu:** Mặc định sau khi Implement & Verify xong, giữ nguyên thay đổi trong working tree để user review; chỉ commit khi user ra lệnh và không dùng `--no-verify`.
* **Đúng phạm vi Plan:** Không sửa hoặc xóa file nằm ngoài danh sách file đã được user `Approve` trong Plan.

---

## 6. Verification Commands (Chạy tối thiểu theo mảng chạm tới)

> **Ưu tiên hiện tại:** Tập trung xây dựng chức năng trước; kiểm tra bằng `go vet` + `go build` (Backend) và `npm run build` (Frontend). Phần viết bộ unit/integration test thực hiện sau ở giai đoạn kiểm thử (`BE-15b`).

```bash
# Backend (Go)
make be-check   # cd backend && go vet ./... && go build ./...

# Frontend (React + TypeScript)
make fe-build   # cd frontend && npm run build

# Cả 2 mảng
make verify
```
