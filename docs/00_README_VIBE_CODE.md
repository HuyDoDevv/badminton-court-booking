# HƯỚNG DẪN VIBE CODE — HỆ THỐNG ĐẶT SÂN CẦU LÔNG TRỰC TUYẾN

Thư mục `docs/` này là **nguồn chân lý duy nhất (Single Source of Truth)** được tách nhỏ theo từng mục đích để bạn gắn ngữ cảnh (`@file`) khi vibe code ở **Bước 10**.

## Bản đồ tài liệu làm việc (Spec-Kit)

| File | Mục đích sử dụng khi vibe code | Khi nào cần đính kèm |
| :--- | :--- | :--- |
| `AGENTS.md` *(root)* | Entry point, quy trình 5 bước (`Plan → Approve → Implement → Verify`), lệnh test | Agent tự đọc đầu mỗi phiên |
| `PRODUCT_VISION.md` *(root)* | Khóa **Active Milestone**, *In/Out of scope* & *Definition of Done* | Khi chọn task & kiểm tra phạm vi |
| `docs/PROGRESS.md` | Bộ nhớ triển khai giữa các phiên (task đã xong, lệnh test đã pass) | Đọc đầu phiên & cập nhật cuối mỗi task |
| `docs/01_PRODUCT_AND_REQUIREMENTS.md` | Yêu cầu khách hàng, phạm vi, Actor, phân quyền, 36 FR / 10 NFR / 40 UC | Khi muốn AI hiểu tổng quan sản phẩm & kiểm tra quyền |
| `docs/02_BUSINESS_RULES_AND_FLOWS.md` | **63 quy tắc nghiệp vụ (`BR01–BR63`)**, máy trạng thái & bất biến chống bug | **Luôn đính kèm** khi code Service/logic nghiệp vụ |
| `docs/03_TECH_STACK_AND_ARCHITECTURE.md` | Stack Go + React + PostgreSQL 17, Modular Monolith, Session Cookie, cấu trúc thư mục | Khi khởi tạo dự án, middleware, repo, scheduler |
| `docs/04_DATABASE_AND_SEED.md` | 22 bảng, ràng buộc chống trùng lịch, dữ liệu Seed & 22 case test DB (`DBT01–DBT22`) | Khi viết migration, seed, GORM model & test DB |
| `docs/05_API_CONTRACT.md` | Toàn bộ REST API `/api/v1/...`, chuẩn JSON, mã lỗi chuẩn, phân pha P1/P2 | Khi code Gin Handler và Axios client trên Frontend |
| `docs/06_UI_UX_AND_SCREENS.md` | Sitemap 3 cổng (`Customer`, `Staff`, `Admin`), mô tả từng màn hình & màu Tailwind | Khi code trang/component React + TypeScript |
| `docs/07_IMPLEMENTATION_CHECKLIST.md` | **31 Task tách riêng `INFRA` / `BE` / `FE`** theo Pha 1 (MVP) → Pha 2 (Nâng cao) | Chọn task & đánh dấu tiến độ |
| `docs/08_CODING_UI_AND_TESTING_STANDARDS.md` | Chuẩn code Go/React, bảo mật, UI (Toast, Error pages, Table mobile), Verification | Đọc trước khi code & review |

## 6 Nguyên tắc bất biến (AI tuyệt đối không được phá vỡ khi code)
1. **Chống trùng lịch nguyên tử:** Mọi thao tác giữ chỗ, bảo trì, hủy sự cố đều khóa `court_slots` theo `id ASC` bằng `SELECT ... FOR UPDATE` trong cùng 1 transaction GORM (`TransactionManager`) + bảo vệ bởi Partial Unique Index `uq_active_booking_detail_slot`.
2. **Tiền tệ:** Luôn dùng `int64` / `BIGINT` theo **VNĐ**, tuyệt đối không dùng `float32`/`float64`. Backend tự tính giá từ DB, không tin tổng tiền từ Frontend gửi lên.
3. **Múi giờ:** Mọi tính toán ngày lịch (`D..D+7`), giờ hoạt động (`05:00–23:00`), hạn 60 phút / 120 phút đều dùng `Asia/Ho_Chi_Minh`.
4. **Thanh toán & Đối soát:** `payment_submissions` chỉ là khai báo, `payment_transactions` mới là tiền thực nhận. Toàn bộ logic `payment_reconciliations` nằm ở **Backend**; Frontend gộp form chọn kết quả vào `PaymentVerify`.
5. **Không xóa cứng dữ liệu nghiệp vụ:** Dùng trạng thái (`INACTIVE`, `CANCELLED`, `LOCKED`, ...) và ghi `audit_logs` cho thao tác nhạy cảm.
6. **Xác thực:** Dùng **Session PostgreSQL (`user_sessions`) + HttpOnly Cookie**, không tự ý đổi sang JWT stateless.

## Tài liệu tham chiếu sẵn trong dự án
* SQL Migration hoàn chỉnh 22 bảng: `backend/migrations/000001_init.up.sql` và `000001_init.down.sql`
* Sơ đồ ERD bản sạch: `docs/diagrams/ERD_dat_san_cau_long_v1.6_clean.drawio`
* Báo cáo tổng hợp v1.7: `docs/reference/Tai_lieu_tong_hop_dat_san_cau_long_v1.7.docx`
