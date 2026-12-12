# Online Badminton Court Booking System (Hệ thống đặt sân cầu lông trực tuyến)

Đồ án môn Công nghệ phần mềm — Hệ thống đặt sân cầu lông trực tuyến cho **01 cơ sở kinh doanh** (khởi tạo 5 sân, Admin thêm sân mới).

## Công nghệ chính thức
* **Frontend:** ReactJS + TypeScript + Tailwind CSS (Vite, React Router, Axios, Recharts)
* **Backend:** Go + Gin + GORM (Modular Monolith)
* **Database:** PostgreSQL 17 (`golang-migrate` SQL thuần, 22 bảng / 40 khóa ngoại)
* **Hạ tầng Dev:** Docker Compose (`postgres:17-alpine` + `axllent/mailpit`)

## Cấu trúc thư mục dự án
```text
badminton-court-booking/
├── AGENTS.md                 # Entry point & quy trình Spec-Kit cho Coding Agent
├── PRODUCT_VISION.md         # Active Milestone, In/Out of scope & Definition of Done
├── README.md
├── .gitignore
├── backend/                  # Go + Gin + GORM (Modular Monolith)
│   ├── cmd/{server,seed}/
│   ├── internal/
│   ├── migrations/           # 000001_init.up.sql / .down.sql (22 bảng PostgreSQL 17)
│   └── tests/
├── frontend/                 # ReactJS + TypeScript + Tailwind CSS
│   └── src/
└── docs/                     # Toàn bộ tài liệu đặc tả & vibe code
    ├── 00_README_VIBE_CODE.md
    ├── 01_PRODUCT_AND_REQUIREMENTS.md
    ├── 02_BUSINESS_RULES_AND_FLOWS.md
    ├── 03_TECH_STACK_AND_ARCHITECTURE.md
    ├── 04_DATABASE_AND_SEED.md
    ├── 05_API_CONTRACT.md
    ├── 06_UI_UX_AND_SCREENS.md
    ├── 07_IMPLEMENTATION_CHECKLIST.md
    ├── 08_CODING_UI_AND_TESTING_STANDARDS.md
    ├── PROGRESS.md
    ├── diagrams/             # ERD_dat_san_cau_long_v1.6_clean.drawio
    └── reference/            # Báo cáo Word v1.7 & đặc tả Bước 9
```

## Cách bắt đầu Vibe Code
1. Mở thư mục `badminton-court-booking/` làm workspace chính trong IDE / Antigravity.
2. Coding Agent sẽ tự đọc `AGENTS.md`, `PRODUCT_VISION.md` và `docs/PROGRESS.md`.
3. Chọn lần lượt từng task trong `docs/07_IMPLEMENTATION_CHECKLIST.md` (bắt đầu từ `INFRA-01`), yêu cầu AI **lên Plan → bạn duyệt `Approve` → AI Implement & Verify**.
