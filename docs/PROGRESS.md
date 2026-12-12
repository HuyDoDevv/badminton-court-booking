# PROGRESS.md — Bộ nhớ triển khai giữa các phiên

> **Quy tắc bắt buộc:** Sau mỗi lần hoàn thành và verify 1 task (`INFRA-xx` / `BE-xx` / `FE-xx`), Coding Agent phải cập nhật file này để các phiên làm việc sau giữ đúng context.

---

## 1. Trạng thái hiện tại
* **Active Milestone:** `M01 — Hạ tầng, Cơ sở dữ liệu & Xác thực`
* **Tiến độ tổng thể:** `0 / 31` task đã hoàn thành (sẵn sàng bắt đầu từ `INFRA-01`)
* **Giai đoạn đồ án:** Đã chốt xong Bước 1 → Bước 9; đang ở đầu **Bước 10 (Lập trình)**

## 2. Tài sản nền tảng đã sẵn sàng trong Repo
* `backend/migrations/000001_init.up.sql` & `000001_init.down.sql` — Schema PostgreSQL 17 hoàn chỉnh (22 bảng, 40 FK, Partial Unique Index, Composite FK, 20 index).
* `docs/diagrams/ERD_dat_san_cau_long_v1.6_clean.drawio` — Sơ đồ ERD bản sạch (đã sửa 16 nhãn `FK NULL / NN`).
* `docs/reference/Tai_lieu_tong_hop_dat_san_cau_long_v1.7.docx` — Tài liệu tổng hợp phân tích & thiết kế Bước 1–Bước 9.
* `AGENTS.md`, `PRODUCT_VISION.md`, `docs/00..08` — Bộ quy chuẩn & đặc tả vibe code kiểu Spec-Kit.

## 3. Nhật ký các Task đã hoàn thành

| Ngày | Task ID | Tóm tắt kết quả thực tế | Verification |
| :---: | :---: | :--- | :--- |
| *(Chưa có)* | — | Bắt đầu từ `INFRA-01` khi user chọn task | — |

---

## 4. Mẫu ghi chép (Agent sao chép khi hoàn thành task)
```markdown
| YYYY-MM-DD | BE-01 | Hoàn thành auth/session cookie + reset password 1 lần + middleware RBAC | `go vet` PASS, `go test ./internal/auth/...` PASS (12/12) |
```
