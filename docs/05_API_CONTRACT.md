# 05. ĐẶC TẢ REST API (`/api/v1`)

> **Quy ước bắt buộc (BE ↔ FE):**
> * **100% tên trường JSON request & response dùng `snake_case`** (vd: `booking_date`, `court_slot_ids`, `quoted_total`, `hold_expires_at`). Không dùng `camelCase` trong payload API.
> * Nếu một task `BE` cần thêm hoặc đổi field JSON, bắt buộc cập nhật file này trước khi triển khai task `FE` tương ứng.
> * Tất cả API dùng JSON (trừ upload ảnh biên lai dùng `multipart/form-data`). Quyền kiểm tra bằng Middleware Session + RBAC và kiểm tra quyền sở hữu trong Service.
> * Nhãn pha: **P1** = Pha 1 (MVP), **P2** = Pha 2 (Mở rộng).

## 1. Mã lỗi chuẩn (`error.code`)
* `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404)
* `DUPLICATE_EMAIL_OR_PHONE` (409), `SLOT_CONFLICT` (409), `PRICE_CHANGED` (409), `DUPLICATE_BANK_REFERENCE` (409), `MAINTENANCE_CONFLICT` (409)
* `INVALID_BOOKING_WINDOW` (422 — ngoài `D..D+7` hoặc dưới 60p), `MISSING_PRICE_RULE` (422), `HOLD_EXPIRED` (422), `CANCELLATION_DEADLINE_PASSED` (422 — dưới 120p), `INVALID_STATE_TRANSITION` (422), `REFUND_EXCEEDS_RECEIVED` (422)

## 2. Danh sách Endpoints

### A. Auth & Hồ sơ (`UC01–UC06`)
| Method | Endpoint | Quyền | Request chính (`snake_case`) | Pha |
| :---: | :--- | :---: | :--- | :---: |
| `POST` | `/auth/register` | Guest | `{ full_name, email, phone, password }` | P1 |
| `POST` | `/auth/login` | Guest | `{ email, password }` → set HttpOnly cookie `sid` | P1 |
| `POST` | `/auth/logout` | C, S, A | Thu hồi session hiện tại | P1 |
| `GET` | `/me` | C, S, A | Trả profile + role | P1 |
| `PATCH` | `/me` | C, S, A | `{ full_name, phone }` | P1 |
| `POST` | `/me/change-password` | C, S, A | `{ current_password, new_password }` | P1 |
| `POST` | `/auth/forgot-password` | Guest | `{ email }` (gửi link 15p qua Mailpit) | P2 |
| `POST` | `/auth/reset-password` | Guest | `{ token, new_password }` (1 lần + thu hồi phiên cũ) | P2 |

### B. Tra cứu công khai (`UC07–UC09`)
| Method | Endpoint | Quyền | Ghi chú | Pha |
| :---: | :--- | :---: | :--- | :---: |
| `GET` | `/courts` | All | Chỉ trả sân `ACTIVE` | P1 |
| `GET` | `/availability?date=YYYY-MM-DD` | All | Trả danh sách sân × 18 khung giờ, `court_slot_id`, giá, trạng thái khả dụng | P1 |
| `GET` | `/prices?date=YYYY-MM-DD` | All | Bảng giá đang hiệu lực | P1 |

### C. Đặt sân, Thanh toán & Hủy (`UC10–UC16`)
| Method | Endpoint | Quyền | Request chính (`snake_case`) | Pha |
| :---: | :--- | :---: | :--- | :---: |
| `POST` | `/bookings/quote` | C, S, A | `{ booking_date, court_slot_ids: [] }` → `{ total_amount, items }` | P1 |
| `POST` | `/bookings` | C | `{ booking_date, court_slot_ids: [], quoted_total }` | P1 |
| `GET` | `/bookings/my` | C | Query: `?status=&page=&limit=` | P1 |
| `GET` | `/bookings/:id` | C(chủ), S, A | Trả booking + details + submissions + transactions + refunds | P1 |
| `GET` | `/bookings/:id/payment-info` | C(chủ), S, A | Trả STK cơ sở, số tiền, mã đơn, `hold_expires_at` | P1 |
| `POST` | `/bookings/:id/payment-submissions` | C(chủ), S, A | `multipart/form-data`: `claimed_amount`, `bank_reference`, `evidence` (file ảnh) | P1 |
| `POST` | `/bookings/:id/cancel` | C(chủ), S, A | `{ reason, confirm_not_transferred?, bank_name?, bank_account_number?, bank_account_holder? }` | P1 |

### D. Vận hành của Staff (`UC14, UC17–UC24`)
| Method | Endpoint | Quyền | Request / Hành vi chính | Pha |
| :---: | :--- | :---: | :--- | :---: |
| `GET` | `/staff/bookings` | S, A | Lọc `?date=&status=&q=&sort=&order=&page=&limit=` | P1 |
| `POST` | `/staff/bookings` | S, A | `{ customer_id?, contact_name, contact_phone, booking_date, court_slot_ids, quoted_total }` | P1 |
| `GET` | `/staff/payment-submissions` | S, A | Danh sách chờ xác minh, ưu tiên đơn gần giờ sân | P1 |
| `POST` | `/staff/bookings/:id/verify-payment` | S, A | `{ submission_id?, bank_reference, amount, received_at, note? }` → đủ tiền tự `CONFIRMED` | P1 |
| `GET` | `/staff/evidence/:submissionId` | S, A | Stream file ảnh minh chứng riêng tư (kiểm tra quyền) | P1 |
| `GET` | `/staff/refunds` | S, A | Lọc `?status=&page=&limit=` | P1 |
| `PATCH` | `/staff/refunds/:id/recipient` | S, A | `{ bank_name, bank_account_number, bank_account_holder }` (`BR63`) | P1 |
| `POST` | `/staff/refunds/:id/claim` | S, A | Chuyển nguyên tử `PENDING → PROCESSING` | P1 |
| `POST` | `/staff/refunds/:id/confirm` | S, A | `{ bank_reference, transferred_at }` → tạo `refund_transactions`, chuyển `COMPLETED` | P1 |
| `POST` | `/staff/booking-details/:id/check-in` | S, A | Chuyển `CONFIRMED → IN_USE`, ghi `check_in_at` | P1 |
| `POST` | `/staff/booking-details/:id/complete` | S, A | `{ check_out_at? }` → mặc định `end_at` (`BR62`), tổng hợp `bookings.status` (`BR46`) | P1 |
| `POST` | `/staff/booking-details/:id/no-show` | S, A | Chỉ sau khi qua `end_at`, tổng hợp `bookings.status` (`BR46`) | P1 |
| `GET / POST / PATCH` | `/staff/maintenances`, `/staff/maintenances/:id` | S, A | Quản lý lịch bảo trì, khóa `court_slots` không trùng đơn | P1 |
| `POST` | `/staff/bookings/:id/reconcile` | S, A | `{ type, bank_reference?, received_amount?, received_at?, resolution?, action }` — **BE xử lý toàn bộ `payment_reconciliations`** | P2 |
| `GET` | `/staff/transactions` | S, A | Tra cứu `payment_transactions` & `refund_transactions` | P2 |

### E. Quản trị Admin & Thông báo (`UC25–UC34, UC39–UC40`)
| Method | Endpoint | Quyền | Chức năng | Pha |
| :---: | :--- | :---: | :--- | :---: |
| `POST / PATCH` | `/admin/courts`, `/admin/courts/:id` | A | Thêm, sửa, bật/tắt sân (`ACTIVE`/`INACTIVE`) | P1 |
| `GET / POST / PATCH` | `/admin/price-rules`, `/admin/price-rules/:id` | A | Quản lý bảng giá, chặn chồng lấn | P1 |
| `GET / PUT` | `/admin/operating-hours` | A | Cập nhật giờ mở/đóng cửa theo thứ | P1 |
| `GET / PATCH` | `/notifications`, `/notifications/:id/read` | C, S, A | Xem & đánh dấu đã đọc thông báo của bản thân | P2 |
| `GET / POST / PATCH` | `/admin/users`, `/admin/users/:id` | A | Xem khách/nhân viên, tạo Staff, khóa/mở TK (thu hồi session) | P2 |
| `GET / POST` | `/admin/incidents` | A | Ghi nhận sự cố, hủy riêng chi tiết bị ảnh hưởng (`BR45, BR61`) & tạo hoàn 100% | P2 |
| `GET` | `/admin/reports/revenue?from=&to=` | A | Tổng nhận, đã hoàn, chờ hoàn, dòng tiền ròng, giá trị sử dụng | P2 |
| `GET` | `/admin/reports/bookings?from=&to=` | A | Số đơn theo trạng thái | P2 |
| `GET` | `/admin/reports/utilization?from=&to=` | A | Tỷ lệ đặt sân vs. tỷ lệ sử dụng thực tế (`check_in_at`, `check_out_at`) | P2 |
| `GET` | `/admin/reports/refunds?from=&to=` | A | Số lượng & giá trị hoàn tiền chờ/đã hoàn | P2 |
| `GET` | `/admin/audit-logs` | A | Lọc `?entity_type=&actor_user_id=&from=&to=` | P2 |
