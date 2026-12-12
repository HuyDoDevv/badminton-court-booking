# BƯỚC 9: THIẾT KẾ KIẾN TRÚC, REST API & GIAO DIỆN (UI/UX)

> [!NOTE]
> **Trạng thái: Đã chốt (11/12/2026) — Sẵn sàng chuyển sang Bước 10 (Lập trình).**
> Bước 9 được xây dựng trên nền tảng **Bước 1–Bước 8 (v1.7)** đã chốt: `ReactJS + TypeScript + Tailwind CSS` \| `Go + Gin + GORM` \| `PostgreSQL 17` \| `Session Cookie` \| `63 BR` (`BR01–BR63`) \| `22 bảng / 40 FK` (`backend/migrations/000001_init.up.sql`).

---

## 9.1. Kiến trúc hệ thống tổng thể (Modular Monolith)

```mermaid
flowchart LR
    subgraph Client["Frontend (ReactJS + TypeScript + Tailwind CSS)"]
        UI_Pub["Customer / Guest UI"]
        UI_Staff["Staff Operations UI"]
        UI_Admin["Admin Management UI"]
    end

    subgraph Backend["Backend Modular Monolith (Go + Gin)"]
        MW["Middleware: CORS, Session Auth, RBAC, RequestID"]
        HDL["HTTP Handlers (DTO Validation)"]
        SVC["15 Domain Services + TransactionManager"]
        REPO["Repository Interfaces (GORM Impl)"]
        SCHED["Scheduler (robfig/cron - mỗi phút)"]
    end

    subgraph Infra["Hạ tầng & Lưu trữ"]
        PG[("PostgreSQL 17\n(22 bảng, Row Lock, Partial Unique Index)")]
        FS[("Private File Storage\n(Ảnh minh chứng CK)")]
        SMTP["SMTP / Mailpit (Dev)\n(Email Reset Password)"]
    end

    UI_Pub & UI_Staff & UI_Admin -->|"REST/JSON + HttpOnly Cookie"| MW
    MW --> HDL --> SVC --> REPO --> PG
    SCHED -->|"Hết hạn 15p / Cảnh báo 30p / Sinh CourtSlot"| SVC
    SVC --> FS
    SVC --> SMTP
```

### Quy ước kỹ thuật cốt lõi
1. **Xác thực & Phiên đăng nhập:**
   * Dùng **Session lưu trong `user_sessions` (PostgreSQL)** + cookie `HttpOnly`, `SameSite=Lax`, `Path=/` (thêm `Secure` khi chạy HTTPS).
   * Thời hạn tối đa **24 giờ**, hết hạn khi không hoạt động **2 giờ** (cập nhật `last_accessed_at`).
   * Khi khóa tài khoản (`users.status = 'LOCKED'`) hoặc đặt lại mật khẩu → thu hồi toàn bộ phiên cũ (`revoked_at = now`).
   * Khi dev khác port (`localhost:5173` gọi `localhost:8080`): cấu hình `CORS` với `AllowCredentials: true` + `AllowOrigins: ["http://localhost:5173"]` (hoặc dùng Vite proxy `/api → http://localhost:8080` để cùng origin, tránh rắc rối cookie/CSRF).
2. **Định dạng Response JSON thống nhất:**
   * Thành công: `{ "data": ..., "meta": { "page": 1, "limit": 20, "total": 100 } }`
   * Lỗi: `{ "error": { "code": "SLOT_CONFLICT", "message": "Khung giờ đã có người đặt", "details": [...] } }`
3. **Quản lý Transaction & Concurrency:**
   * `Service` gọi `txManager.WithinTransaction(ctx, func(txCtx) error { ... })` để tất cả `Repository` dùng chung 1 transaction GORM.
   * Mọi thao tác giữ chỗ / bảo trì / sự cố đều khóa `court_slots` theo thứ tự `id ASC` bằng `SELECT ... FOR UPDATE`.
4. **Migration & Seed:**
   * Dùng `golang-migrate` (SQL thuần có phiên bản trong `backend/migrations/`), **không** dùng `GORM AutoMigrate` khi chạy thật.
   * Tách script seed riêng (`roles`, `5 courts`, `7 operating_hours`, `18 time_slots`, `price_rules` mẫu, `11 system_settings`, tài khoản `Admin`/`Staff` mẫu, `720 court_slots`).

---

## 9.2. Cấu trúc thư mục dự án

```text
badminton-booking/
├── docker-compose.yml              # PostgreSQL 17 + Mailpit (dev SMTP)
├── .env.example
├── backend/
│   ├── cmd/
│   │   ├── server/main.go          # Khởi chạy HTTP server + Scheduler
│   │   └── seed/main.go            # Nạp dữ liệu khởi tạo an toàn
│   ├── migrations/                 # File SQL golang-migrate (000001_init.up.sql / .down.sql)
│   ├── internal/
│   │   ├── config/                 # Đọc biến môi trường, múi giờ Asia/Ho_Chi_Minh
│   │   ├── database/               # Kết nối PostgreSQL + TransactionManager
│   │   ├── middleware/             # AuthSession, RequireRole, CORS, RequestID, ErrorHandler
│   │   ├── router/                 # Đăng ký route /api/v1/...
│   │   ├── scheduler/              # Cron mỗi phút (hết hạn 15p, cảnh báo 30p, sinh slot)
│   │   ├── storage/                # Lưu/đọc file minh chứng riêng tư (local disk)
│   │   ├── mailer/                 # Gửi email reset mật khẩu qua SMTP/Mailpit
│   │   ├── auth/                   # handler.go, service.go, repository.go, model.go, dto.go
│   │   ├── user/
│   │   ├── court/                  # courts, operating_hours, time_slots, court_slots
│   │   ├── pricing/                # price_rules + tính tổng tiền
│   │   ├── booking/                # bookings, booking_details (đặt sân, đặt hộ, hủy)
│   │   ├── payment/                # payment_submissions, payment_transactions, payment_reconciliations (toàn bộ logic đối soát nằm ở BE)
│   │   ├── refund/                 # refund_requests, refund_items, refund_transactions
│   │   ├── usage/                  # check-in, check-out, complete, no-show
│   │   ├── maintenance/            # maintenance_schedules
│   │   ├── incident/               # incidents + hủy sự cố 1 phần
│   │   ├── notification/           # notifications
│   │   ├── report/                 # doanh thu, số đơn, hiệu suất, hoàn tiền
│   │   ├── setting/                # system_settings
│   │   └── audit/                  # audit_logs
│   └── tests/                      # Integration tests với PostgreSQL (DBT01–DBT22)
└── frontend/
    ├── vite.config.ts              # Proxy /api -> http://localhost:8080
    └── src/
        ├── api/                    # Axios instance + API modules theo domain
        ├── components/             # UI dùng chung (StatusBadge, CourtGrid, CountdownTimer, Modal)
        ├── layouts/                # PublicLayout, StaffLayout, AdminLayout
        ├── hooks/                  # useAuth, useAvailability, useNotifications
        ├── routes/                 # ProtectedRoute theo Role (Customer / Staff / Admin)
        ├── types/                  # TypeScript interfaces khớp DTO backend
        └── pages/
            ├── public/             # Home, CourtList, AvailabilityBooking, Login, Register, ResetPassword
            ├── customer/           # BookingDetail, PaymentSubmit, MyBookings, Profile, Notifications
            ├── staff/              # StaffDashboard, BookingList, StaffCreateBooking, PaymentVerify (gộp form kết quả đối soát), Refunds, CheckInOut, Maintenance
            └── admin/              # Courts, PriceRules, OperatingHours, Incidents, Users, Reports, AuditLogs
```

---

## 9.3. Thiết kế REST API (Prefix: `/api/v1`)

> Ký hiệu phân pha: **P1** = Pha 1 (Core MVP), **P2** = Pha 2 (Nâng cao – đối soát & sự cố 1 phần).

### A. Tài khoản & Hồ sơ (`UC01–UC06`)
| Method | Endpoint | Quyền | Chức năng | Pha |
| :---: | :--- | :---: | :--- | :---: |
| `POST` | `/auth/register` | Guest | Đăng ký tài khoản Customer (`UC01`) | P1 |
| `POST` | `/auth/login` | Guest | Đăng nhập, cấp HttpOnly Session Cookie (`UC02`) | P1 |
| `POST` | `/auth/logout` | C, S, A | Thu hồi phiên hiện tại (`UC03`) | P1 |
| `POST` | `/auth/forgot-password` | Guest | Gửi email link reset 15 phút (`UC04`) | P1 |
| `POST` | `/auth/reset-password` | Guest | Đặt lại mật khẩu + thu hồi phiên cũ (`UC04`) | P1 |
| `GET` | `/me` | C, S, A | Lấy thông tin người dùng hiện tại + Role | P1 |
| `PATCH` | `/me` | C, S, A | Cập nhật họ tên, SĐT (`UC05`) | P1 |
| `POST` | `/me/change-password` | C, S, A | Đổi mật khẩu (`UC06`) | P1 |

### B. Tra cứu sân, lịch trống & giá (`UC07–UC09`)
| Method | Endpoint | Quyền | Chức năng | Pha |
| :---: | :--- | :---: | :--- | :---: |
| `GET` | `/courts` | All | Danh sách sân đang hoạt động (`UC07`) | P1 |
| `GET` | `/availability?date=YYYY-MM-DD` | All | Lưới `sân × 18 khung giờ`, trạng thái & giá (`UC08`, `BR53`) | P1 |
| `GET` | `/prices?date=YYYY-MM-DD` | All | Bảng giá áp dụng theo sân/ngày/giờ (`UC09`) | P1 |

### C. Đặt sân, Thanh toán & Hủy đơn (`UC10–UC16`)
| Method | Endpoint | Quyền | Chức năng | Pha |
| :---: | :--- | :---: | :--- | :---: |
| `POST` | `/bookings/quote` | C, S, A | Tính tổng tiền dự kiến trước khi xác nhận (`UC36`) | P1 |
| `POST` | `/bookings` | C | Tạo đơn trực tuyến & giữ chỗ 15 phút nguyên tử (`UC10`) | P1 |
| `GET` | `/bookings/my` | C | Lịch sử đặt sân của bản thân (`UC11`) | P1 |
| `GET` | `/bookings/:id` | C (chủ), S, A | Xem chi tiết đơn + các lượt + trạng thái thanh toán/hoàn (`UC12`) | P1 |
| `GET` | `/bookings/:id/payment-info` | C (chủ), S, A | Xem STK cơ sở, số tiền, nội dung CK (`UC15`) | P1 |
| `POST` | `/bookings/:id/payment-submissions` | C (chủ), S, A | Gửi khai báo chuyển khoản + upload minh chứng (`UC16`) | P1 |
| `POST` | `/bookings/:id/cancel` | C (chủ), S, A | Hủy đơn (`PENDING_PAYMENT` hoặc `CONFIRMED` ≥ 120p, `BR60`) (`UC13`) | P1 |

### D. Vận hành của Nhân viên (`UC14, UC17–UC24`)
| Method | Endpoint | Quyền | Chức năng | Pha |
| :---: | :--- | :---: | :--- | :---: |
| `GET` | `/staff/bookings` | S, A | Tra cứu, lọc toàn bộ đơn theo ngày/trạng thái/SĐT (`UC20`) | P1 |
| `POST` | `/staff/bookings` | S, A | Đặt sân hộ khách (có hoặc chưa có tài khoản) (`UC14`) | P1 |
| `GET` | `/staff/payment-submissions` | S, A | Danh sách đơn chờ xác minh (ưu tiên sắp đến giờ sân) (`UC17`) | P1 |
| `POST` | `/staff/bookings/:id/verify-payment` | S, A | Xác minh tiền nhận đủ → tự chuyển `CONFIRMED` (`UC17`) | P1 |
| `POST` | `/staff/bookings/:id/reconcile` | S, A | Backend xử lý toàn bộ đối soát thiếu (`BR59`), thừa, đến muộn, xác minh muộn (`BR42–44`) và lưu `payment_reconciliations` | P2 |
| `GET` | `/staff/transactions` | S, A | Tra cứu giao dịch thu & hoàn (`UC19`) | P1 |
| `GET` | `/staff/refunds` | S, A | Danh sách yêu cầu hoàn tiền (`UC18`) | P1 |
| `PATCH` | `/staff/refunds/:id/recipient` | S, A | Nhập/sửa STK nhận hoàn thay khách đặt hộ (`BR63`) | P1 |
| `POST` | `/staff/refunds/:id/claim` | S, A | Nhận xử lý hoàn tiền nguyên tử (`PROCESSING`) (`UC18`) | P1 |
| `POST` | `/staff/refunds/:id/confirm` | S, A | Ghi nhận mã GD đã chuyển hoàn (`COMPLETED`) (`UC18`) | P1 |
| `POST` | `/staff/booking-details/:id/check-in` | S, A | Ghi nhận khách nhận sân (`UC21`) | P1 |
| `POST` | `/staff/booking-details/:id/complete` | S, A | Ghi nhận hoàn thành + mặc định `check_out_at` (`UC22`, `BR62`) | P1 |
| `POST` | `/staff/booking-details/:id/no-show` | S, A | Ghi nhận vắng mặt sau khi hết lượt (`UC23`) | P1 |
| `GET / POST / PATCH` | `/staff/maintenances` | S, A | Xem / tạo / hủy lịch bảo trì không trùng đơn (`UC24`) | P1 |
| `GET` | `/staff/evidence/:submissionId` | S, A | Tải/xem ảnh minh chứng chuyển khoản riêng tư (có kiểm tra quyền) | P1 |

### E. Quản trị, Sự cố, Thông báo & Báo cáo (`UC25–UC34, UC39–UC40`)
| Method | Endpoint | Quyền | Chức năng | Pha |
| :---: | :--- | :---: | :--- | :---: |
| `POST / PATCH` | `/admin/courts`, `/admin/courts/:id` | A | Thêm, sửa, ngừng hoạt động sân (`UC25`) | P1 |
| `GET / POST / PATCH` | `/admin/price-rules` | A | Quản lý bảng giá, kiểm tra không chồng lấn (`UC26`) | P1 |
| `GET / PUT` | `/admin/operating-hours` | A | Quản lý giờ hoạt động theo thứ (`UC27`) | P1 |
| `GET / POST / PATCH` | `/admin/users` | A | Quản lý khách hàng, tạo Staff, khóa/mở tài khoản, phân quyền (`UC28–30`) | P1 |
| `GET / POST` | `/admin/incidents` | A | Xem lịch sử & tạo sự cố hủy chi tiết bị ảnh hưởng (`UC39`, `BR61`) | P2 |
| `GET` | `/admin/reports/revenue` | A | Thống kê doanh thu (thu, đã hoàn, chờ hoàn, giá trị sử dụng) (`UC31`) | P1 |
| `GET` | `/admin/reports/bookings` | A | Thống kê số lượng đơn theo trạng thái (`UC32`) | P1 |
| `GET` | `/admin/reports/utilization` | A | Thống kê hiệu suất đặt & sử dụng thực tế (`UC33`) | P1 |
| `GET` | `/admin/reports/refunds` | A | Thống kê giao dịch hoàn tiền (`UC34`) | P1 |
| `GET` | `/admin/audit-logs` | A | Xem nhật ký thao tác nhạy cảm (lọc theo entity/user/ngày) | P1 |
| `GET / PATCH` | `/notifications`, `/notifications/:id/read` | C, S, A | Xem & đánh dấu đã đọc thông báo trên web (`UC40`) | P1 |

---

## 9.4. Thiết kế Giao diện (Sitemap & Màn hình trọng tâm)

### A. Sitemap theo 3 không gian làm việc
1. **Cổng Khách hàng (Public & Customer):**
   * `/` — Trang chủ giới thiệu cơ sở, 5 sân, giờ mở cửa (`05:00–23:00`), nút "Đặt sân ngay".
   * `/booking` — **Lưới đặt sân trực tuyến** (chọn ngày `D..D+7`, bảng `5 sân × 18 khung giờ`, chọn nhiều ô, thanh tóm tắt tổng tiền bên phải/dưới).
   * `/bookings/:id` — **Chi tiết đơn & Thanh toán** (đồng hồ đếm ngược 15 phút, thông tin chuyển khoản/QR tĩnh, form gửi mã GD + ảnh biên lai, nút Hủy đơn + form nhập STK nhận hoàn).
   * `/my-bookings` — Lịch sử đơn của tôi (lọc theo trạng thái).
   * `/profile`, `/notifications`, `/login`, `/register`, `/forgot-password`, `/reset-password`.
2. **Cổng Nhân viên (Staff Portal — `/staff/...`):**
   * `/staff/dashboard` — Tổng quan trong ngày: số đơn chờ xác minh (nhấn mạnh cảnh báo quá 30p / sắp đến giờ), số lượt sắp check-in, số yêu cầu hoàn sắp quá hạn 24h.
   * `/staff/bookings` & `/staff/bookings/new` — Danh sách đơn & Đặt hộ khách vãng lai.
   * `/staff/payments` — **Hàng đợi xác minh thanh toán (`PaymentVerify`)**: xem ảnh biên lai đối chiếu app ngân hàng; trong cùng 1 form chỉ chọn kết quả (*Đủ tiền* / *Thiếu hoặc chưa thấy tiền* / *Thừa tiền*), toàn bộ logic tính toán & lưu `payment_reconciliations` do Backend xử lý (không tách trang `Reconcile` riêng trên FE).
   * `/staff/check-in` — **Bảng vận hành sân theo ngày** (check-in, hoàn thành/check-out, đánh dấu vắng mặt cho từng chi tiết lượt).
   * `/staff/refunds` — Danh sách hoàn tiền (nhập STK thay khách đặt hộ, nút *Nhận xử lý*, nhập mã GD đã chuyển).
   * `/staff/maintenances` — Tạo và theo dõi lịch bảo trì.
3. **Cổng Quản trị (Admin Portal — `/admin/...`, kế thừa toàn bộ menu Staff):**
   * `/admin/courts`, `/admin/prices`, `/admin/operating-hours` — Cấu hình sân, bảng giá theo khung giờ/thứ, giờ mở cửa.
   * `/admin/incidents` — Ghi nhận sự cố, xem trước danh sách lượt bị ảnh hưởng và xác nhận hủy + hoàn 100%.
   * `/admin/users` — Quản lý khách hàng, tạo tài khoản Staff, khóa/mở tài khoản.
   * `/admin/reports` — Biểu đồ doanh thu (`Recharts`), số đơn, hiệu suất đặt vs. sử dụng thực tế, thống kê hoàn tiền.
   * `/admin/audit-logs` — Bảng nhật ký thao tác nhạy cảm.

### B. Quy ước màu sắc trạng thái (Tailwind CSS)
* **Ô khung giờ trên Lưới đặt sân:**
  * `AVAILABLE` (Còn trống): Trắng / viền xanh lá (`border-emerald-400 hover:bg-emerald-50`)
  * Đang chọn (trên UI): Xanh lá đậm (`bg-emerald-600 text-white`)
  * `HELD` (Đang giữ chỗ 15p): Vàng cam (`bg-amber-100 text-amber-800`)
  * `BOOKED` / `IN_USE` (Đã đặt / Đang chơi): Xanh dương / Xám đậm (`bg-slate-200 text-slate-600`)
  * `BLOCKED` (Bảo trì / Sự cố / Quá giờ / Thiếu giá): Đỏ nhạt / Xám khóa (`bg-rose-100 text-rose-700` hoặc `bg-slate-100 text-slate-400`)
* **Nhãn trạng thái đơn (`StatusBadge`):**
  * `PENDING_PAYMENT`: Vàng | `PENDING_VERIFICATION`: Cam | `CONFIRMED`: Xanh dương | `IN_USE`: Tím/Xanh ngọc | `COMPLETED`: Xanh lá | `CANCELLED` / `EXPIRED`: Xám | `NO_SHOW` / `CLOSED`: Đỏ nhạt.
