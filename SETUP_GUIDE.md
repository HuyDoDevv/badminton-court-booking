# SETUP_GUIDE.md — Hướng dẫn Chạy Dự án Local

Tài liệu hướng dẫn thiết lập và chạy toàn bộ **Hệ thống Đặt sân Cầu lông Trực tuyến** (PostgreSQL 18 + Backend Go + Frontend React) trên máy cá nhân.

---

## 1. Yêu cầu môi trường
* **Docker Desktop** (để chạy PostgreSQL 18)
* **Go** `>= 1.25`
* **Node.js** `>= 20` & **npm**
* **GNU Make** (có sẵn trên macOS/Linux)

---

## 2. Cấu hình biến môi trường (`.env`)

1. Tại thư mục gốc `badminton-court-booking/`, tạo file `.env` từ mẫu:
   ```bash
   cp .env.example .env
   ```
2. Mở file `.env` và điền giá trị thực tế cho máy local (thay toàn bộ placeholder `contact_system`), ví dụ:
   * `APP_PORT=8080`, `APP_TIMEZONE=Asia/Ho_Chi_Minh`, `FRONTEND_ORIGIN=http://localhost:5173`
   * `POSTGRES_HOST=localhost`, `POSTGRES_PORT=5432`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `DATABASE_URL`
   * `SESSION_COOKIE_NAME=sid`, `SESSION_COOKIE_SECURE=false`, `SESSION_MAX_AGE_HOURS=24`, `SESSION_IDLE_TIMEOUT_HOURS=2`
   * `EVIDENCE_STORAGE_DIR=./storage/evidence`, `EVIDENCE_MAX_SIZE_MB=5`
   * `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`, `SEED_STAFF_EMAIL` / `SEED_STAFF_PASSWORD`, `SEED_CUSTOMER_EMAIL` / `SEED_CUSTOMER_PASSWORD`

> **Lưu ý:** File `.env` đã nằm trong `.gitignore`, **không bao giờ commit lên Git**.

---

## 3. Khởi chạy Cơ sở dữ liệu (PostgreSQL 18)

Mở **Docker Desktop**, sau đó chạy:

```bash
# 1. Bật container PostgreSQL 18
make db-up
make db-status   # Đợi trạng thái (healthy)

# 2. Chạy migration tạo đủ 22 bảng
make db-migrate-up

# 3. Nạp dữ liệu mẫu ban đầu (3 roles, 3 user, 5 sân, 18 khung giờ, 70 bảng giá, 11 cấu hình, 720 court_slots)
make db-seed
```

*(Khi cần xóa sạch và dựng lại DB mẫu từ đầu: chạy `make db-reset`.)*

---

## 4. Khởi chạy Backend & Frontend

### Cách nhanh (1 lệnh chạy đồng thời cả BE & FE)
```bash
cd frontend && npm install   # Chỉ cần chạy lần đầu
cd .. && make dev            # Chạy cả BE (:8080) + FE (:5173); nhấn Ctrl+C để dừng cả hai
```

### Hoặc chạy riêng 2 Terminal
* **Terminal 1 — Backend (Go + Gin, cổng `8080`):** `make be-run`
* **Terminal 2 — Frontend (React + Vite, cổng `5173`):** `make fe-dev`

Mở trình duyệt tại **`http://localhost:5173`** (Vite đã cấu hình proxy `/api → http://localhost:8080`).

---

## 5. Lệnh kiểm tra nhanh (`Makefile`)
* `make help` — Xem danh sách toàn bộ lệnh.
* `make be-check` — Chạy `go vet ./...` và `go build ./...`.
* `make fe-build` — Chạy `tsc --noEmit` và `vite build`.
* `make verify` — Chạy cả `be-check` và `fe-build`.

---

## 6. Xử lý lỗi thường gặp
* **DBeaver / Backend nối vào nhầm DB (thấy 0 bảng) trên macOS:**
  Nếu máy bạn có cài Homebrew `postgresql@18` đang chạy ở `127.0.0.1:5432`, macOS sẽ ưu tiên nó thay vì Docker. Tắt dịch vụ Homebrew bằng:
  ```bash
  brew services stop postgresql@18
  ```
  Hoặc đổi `POSTGRES_PORT=5433` trong `.env` và chạy lại `make db-up`.
* **Container PostgreSQL 18 báo lỗi volume `/var/lib/postgresql/data`:**
  Xóa volume cũ rỗng bằng `docker compose down -v` rồi chạy lại `make db-up && make db-migrate-up && make db-seed`.
