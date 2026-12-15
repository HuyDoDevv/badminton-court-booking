# PROGRESS.md — Bộ nhớ triển khai giữa các phiên

> **Quy tắc bắt buộc:** Sau mỗi lần hoàn thành và verify 1 task (`INFRA-xx` / `BE-xx` / `FE-xx` / `REL-xx`), Coding Agent phải cập nhật file này để các phiên làm việc sau giữ đúng context.

---

## 1. Trạng thái hiện tại
* **Active Milestone:** `M01 — Hạ tầng, Cơ sở dữ liệu & Auth lõi (MVP)`
* **Nhánh mặc định:** `develop` | **Nhánh release cuối:** `main`
* **Tiến độ Pha 1 (MVP):** `4 / 34` sub-task (`INFRA`: 3/3 ✅, `BE`: 1/16, `FE`: 0/15)
* **Tiến độ Pha 2 (Mở rộng & Bước 12):** `0 / 15` task (`BE`: 0/7, `FE`: 0/5, `REL`: 0/3)
* **Giai đoạn đồ án:** Đang thực hiện **Bước 10 — Milestone `M01`** (đã xong `INFRA-01..03`, `BE-01.1`; tiếp theo `BE-01.2`)

## 2. Tài sản nền tảng đã sẵn sàng trong Repo
* `backend/migrations/000001_init.up.sql` & `000001_init.down.sql` — Schema PostgreSQL 17 hoàn chỉnh (22 bảng, 40 FK, Partial Unique Index, Composite FK, 20 index).
* `docs/diagrams/ERD_dat_san_cau_long_v1.6_clean.drawio` — Sơ đồ ERD bản sạch (đã sửa 16 nhãn `FK NULL / NN`).
* `docs/reference/Tai_lieu_tong_hop_dat_san_cau_long_v1.7.docx` — Tài liệu tổng hợp phân tích & thiết kế Bước 1–Bước 9.
* `README.md` (giới thiệu dự án thuần túy cho GitHub), `AGENTS.md`, `PRODUCT_VISION.md`, `docs/HUMAN_WORKFLOW.md`, `docs/00..08`.

## 3. Nhật ký các Task đã hoàn thành

| Ngày | Task ID | Tóm tắt kết quả thực tế | Verification |
| :---: | :---: | :--- | :--- |
| 2026-12-12 | `docs/mvp-scope-and-standards` | Chốt phân tách Pha 1 (MVP: 23 task) vs. Pha 2 (Mở rộng: 15 task), tách `README.md` sạch & `docs/HUMAN_WORKFLOW.md`, khóa JSON `snake_case`, bổ sung `Makefile`/`SETUP_GUIDE.md`/Bước 12 | Rà soát file & `git status` trên nhánh `docs/mvp-scope-and-standards` |
| 2026-12-14 | `INFRA-01` | Tạo `docker-compose.yml` (PostgreSQL 18.7), `.env.example` (placeholder), `.env` (local), `Makefile` (`db-up`, `db-down`, `db-migrate-up/down`, `db-seed`, `db-reset`, `be-test`, `fe-build`, `verify`) trên nhánh `feat/INFRA-01-docker-setup` | `docker compose config` PASS, `make db-up` PASS (`healthy`), `make db-migrate-up` PASS (22/22 bảng), `make help`/`make verify` PASS |
| 2026-12-15 | `INFRA-02` | Khởi tạo `backend/` theo cấu trúc `project-mini-e-commerce` (`cmd/api`, `cmd/seed`, `internal/{app,config,db,middleware,routes,validation,utils}`), GORM + `TransactionManager`, `ResponseError`/`HandleValidationErrors`/`RecoveryMiddleware` chi tiết + `trace_id`, dọn `.gitkeep` & tạm gác viết test sang sau | `make be-check` (`go vet` + `go build ./...`) PASS |
| 2026-12-15 | `INFRA-03` | Khởi tạo `frontend/` (Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router + Axios + proxy `/api → 8080`), tạo `SETUP_GUIDE.md`, thêm `make fe-dev` trên nhánh `feat/INFRA-03-frontend-bootstrap-setup-guide` | `npm install` PASS (110 pkgs, 0 vulnerabilities), `make verify` (`be-check` + `tsc --noEmit` + `vite build`) PASS |
| 2026-12-15 | `BE-01.1` | Tạo Models (`Role`, `User`, `UserSession`), Repositories (`RoleRepository`, `UserRepository`, `SessionRepository`), và API `POST /api/v1/auth/register` (gán cứng `CUSTOMER`, băm `bcrypt`, bắt trùng email/SĐT `409`) trên nhánh `feat/BE-01.1-auth-register` | `make be-check` (`go vet ./... && go build ./...`) PASS |

---

## 4. Mẫu ghi chép (Agent sao chép khi hoàn thành task)
```markdown
| YYYY-MM-DD | BE-01 | Hoàn thành auth/session cookie lõi + middleware RBAC | `go vet` PASS, `go test ./internal/auth/...` PASS (10/10) |
```
