# 03. CÔNG NGHỆ, KIẾN TRÚC & QUY CHUẨN CODE

## 1. Tech Stack chính thức (Đã chốt — không thay đổi)
* **Frontend:** `ReactJS` + `TypeScript` + `Tailwind CSS` (cùng `Vite`, `React Router`, `Axios`, `Recharts`).
* **Backend:** `Go` + `Gin` + `GORM` (cùng `golang-migrate`, `robfig/cron/v3`, `golang.org/x/crypto/bcrypt`, `testify`).
* **Database:** `PostgreSQL 17`.
* **Hạ tầng Dev (`docker-compose.yml`):** `postgres:17-alpine` + `axllent/mailpit` (test gửi email quên mật khẩu local).

## 2. Kiến trúc Backend: Modular Monolith
Luồng xử lý chuẩn:
`React UI → REST/JSON (+ HttpOnly Cookie) → Gin Middleware → Handler → Service → Repository (Interface) → PostgreSQL 17`

* **Quy tắc phân tầng:**
  * `Handler`: Nhận HTTP request, bind & validate DTO, gọi `Service`, trả JSON chuẩn. Không chứa logic nghiệp vụ.
  * `Service`: Chứa 100% quy tắc nghiệp vụ (`BR01–BR63`), kiểm tra quyền sở hữu, mở transaction qua `TransactionManager`, gọi `AuditService` & `NotificationService`. **Không phụ thuộc `gin.Context` hay `*gorm.DB` trực tiếp.**
  * `Repository`: Định nghĩa bằng `interface` trong từng module; bản triển khai `Gorm*Repository` nhận `*gorm.DB` từ `ctx` (nếu đang trong transaction) hoặc DB mặc định.
  * `TransactionManager`: Hàm `WithinTransaction(ctx, func(txCtx context.Context) error)` giúp nhiều Repository dùng chung 1 transaction PostgreSQL.
  * `Scheduler`: Chạy trong cùng tiến trình server (`robfig/cron`), tick mỗi phút gọi trực tiếp các `Service` nội bộ:
    1. Hết hạn giữ chỗ 15 phút (`PENDING_PAYMENT`).
    2. Cảnh báo xác minh quá 30 phút (trong `05:00–23:00`) & cảnh báo ưu tiên khi đến giờ sân.
    3. Sinh bổ sung `court_slots` cho ngày `D+7`.

## 3. Xác thực, Bảo mật & Lưu trữ file
* **Session Cookie (không dùng JWT):**
  * Tạo token ngẫu nhiên 32 byte → lưu `SHA-256(token)` vào `user_sessions.token_hash`.
  * Trả cookie `sid` với `HttpOnly: true`, `SameSite: Lax`, `Path: /` (`Secure: true` ở production).
  * Hạn tối đa **24 giờ**, timeout không hoạt động **2 giờ** (cập nhật `last_accessed_at`).
  * Vite dev server cấu hình proxy `/api → http://localhost:8080` để cùng origin, tránh lỗi CORS/cookie.
* **Quên mật khẩu:** Token ngẫu nhiên lưu `SHA-256(token)` vào `password_reset_tokens`, hạn **15 phút**, tiêu thụ 1 lần nguyên tử (`used_at IS NULL`), đồng thời thu hồi toàn bộ `user_sessions` cũ của user.
* **Minh chứng chuyển khoản:** Lưu vào thư mục riêng tư trên disk (`storage/evidence/`), DB chỉ lưu khóa file tương đối; không expose static public — chỉ đọc qua endpoint có kiểm tra quyền `GET /api/v1/staff/evidence/:submissionId`.

## 4. Cấu trúc thư mục chuẩn

```text
badminton-booking/
├── docker-compose.yml
├── .env.example
├── docs/                           # Bộ tài liệu vibe code này
├── backend/
│   ├── cmd/
│   │   ├── server/main.go
│   │   └── seed/main.go
│   ├── migrations/
│   │   ├── 000001_init.up.sql
│   │   └── 000001_init.down.sql
│   ├── internal/
│   │   ├── config/
│   │   ├── database/               # postgres.go, tx_manager.go
│   │   ├── middleware/             # auth.go, rbac.go, cors.go, request_id.go
│   │   ├── router/
│   │   ├── scheduler/
│   │   ├── storage/
│   │   ├── mailer/
│   │   ├── auth/                   # handler.go, service.go, repository.go, model.go, dto.go
│   │   ├── user/
│   │   ├── court/
│   │   ├── pricing/
│   │   ├── booking/
│   │   ├── payment/                # payment_submissions, payment_transactions, payment_reconciliations (logic BE)
│   │   ├── refund/
│   │   ├── usage/
│   │   ├── maintenance/
│   │   ├── incident/
│   │   ├── notification/
│   │   ├── report/
│   │   ├── setting/
│   │   └── audit/
│   └── tests/                      # integration tests PostgreSQL (DBT01–DBT22)
└── frontend/
    ├── vite.config.ts
    └── src/
        ├── api/
        ├── components/
        ├── layouts/
        ├── hooks/
        ├── routes/
        ├── types/
        └── pages/
            ├── public/
            ├── customer/
            ├── staff/              # StaffDashboard, BookingList, StaffCreateBooking, PaymentVerify (gộp đối soát), Refunds, CheckInOut, Maintenance
            └── admin/              # Courts, PriceRules, OperatingHours, Incidents, Users, Reports, AuditLogs
```

## 5. Quy ước lập trình chung
* **Tiền tệ:** `int64` (VNĐ), hiển thị định dạng `100.000đ` ở Frontend.
* **Thời gian:** Load location `Asia/Ho_Chi_Minh` một lần ở startup; giao tiếp API bằng chuỗi ISO-8601 (`RFC3339`) và ngày `YYYY-MM-DD`.
* **Format JSON:**
  * Thành công: `{ "data": <object|array>, "meta": { "page": 1, "limit": 20, "total": 50 } }`
  * Lỗi: `{ "error": { "code": "UPPER_SNAKE_CODE", "message": "Thông báo tiếng Việt rõ ràng", "details": {} } }`
* **Không dùng `AutoMigrate`:** Luôn chạy SQL migration từ `backend/migrations/`.
