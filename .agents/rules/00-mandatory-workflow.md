---
trigger: always_on
description: Cổng bắt buộc cho mọi đoạn chat mới — đọc đủ nguồn tài liệu, giữ đúng 1 luồng Spec-Kit 5 bước, tuân thủ PR Size Cap và cập nhật đủ tài liệu nghiệm thu.
---

# RULE BẮT BUỘC: ĐỌC ĐỦ NGUỒN TÀI LIỆU & TUÂN THỦ 1 LUỒNG DUY NHẤT

Mọi Coding Agent (dù ở đoạn chat mới hoàn toàn hay đang tiếp nối) **TUYỆT ĐỐI KHÔNG** được lên Plan hay sửa bất kỳ file code nào trước khi hoàn thành **Cổng đọc bắt buộc** dưới đây.

## 1. Cổng đọc bắt buộc theo đúng thứ tự (KHÔNG ĐƯỢC BỎ QUA)
Trước khi lập Plan hoặc viết/sửa code, bắt buộc phải đọc:
1. `AGENTS.md` — Quy tắc tổng, stack chính thức, danh sách cấm.
2. `PRODUCT_VISION.md` — Active Milestone, In-scope / Out-of-scope, Task Quality Gate.
3. `docs/PROGRESS.md` — Trạng thái thực tế và task đã xong ở các phiên trước.
4. `docs/07_IMPLEMENTATION_CHECKLIST.md` — Task ID chính xác, thứ tự phụ thuộc.
5. `docs/08_CODING_UI_AND_TESTING_STANDARDS.md` — Chuẩn code Go/React, bảo mật, UI, quy trình git & Verification.
6. Tài liệu đặc tả theo mảng làm việc:
   - **Backend:** `docs/02_BUSINESS_RULES_AND_FLOWS.md`, `docs/03_TECH_STACK_AND_ARCHITECTURE.md`, `docs/04_DATABASE_AND_SEED.md`, `docs/05_API_CONTRACT.md`, `backend/migrations/000001_init.up.sql`.
   - **Frontend:** `docs/05_API_CONTRACT.md`, `docs/06_UI_UX_AND_SCREENS.md`, và thiết kế đã chốt tại `../ui-design-v2/`.

> Trong mọi bản Plan gửi cho người dùng, **bắt buộc phải nêu ngắn gọn mục `Nguồn đã đối chiếu`** để chứng minh đã đọc đủ các file trên.

## 2. Một luồng duy nhất — Spec-Kit 5 bước (CẤM ĐI TẮT)
1. **Chọn đúng 1 Task / Sub-task nhỏ** khớp với `docs/07_IMPLEMENTATION_CHECKLIST.md`.
2. **Trình bày bản PLAN đủ 7 mục** (CHƯA sửa bất kỳ file code nào):
   - `Nguồn đã đối chiếu` & `Task ID / Milestone (Vision alignment)`
   - `Mục tiêu & Quy tắc nghiệp vụ áp dụng (BRxx)`
   - `Ngoài phạm vi task này (Out-of-scope)`
   - `Acceptance Criteria` (đo kiểm được)
   - `Danh sách file dự kiến [NEW]/[MOD] & Ước lượng quy mô` (số file + số dòng code)
   - `Kế hoạch Verification` (lệnh `make verify` / `make be-check` / `make fe-build`)
   - **Kiểm tra PR Size Cap (BẮT BUỘC):**
     - Mục tiêu **`~200–450` dòng code mới** (tối đa **`~6–8` file logic**).
     - Nếu ước lượng vượt **`~500` dòng** → **BẮT BUỘC tự động chẻ thành Sub-task** (`.1`, `.2`, ...) theo lát cắt dọc nhỏ ngay trong Plan, tuyệt đối không gộp PR phình to.
     - Mọi PR/Sub-task phải biên dịch sạch độc lập (`make verify` / `npm run build` / `go build` PASS).
3. **Dừng chờ người dùng gõ `Approve`** (không tự ý code trước khi có đồng ý).
4. **Implement & Verify:** Tách nhánh `feat/<TASK-ID>-<mo-ta>` từ nhánh nền hiện hành, chỉ sửa đúng phạm vi Plan, chạy lệnh Verification thực tế (không bao giờ báo "xong" khi chưa chạy verify).
5. **Đóng task đầy đủ 3 file tài liệu (KHÔNG ĐƯỢC QUÊN):**
   - Đánh dấu `[x]` trong `docs/07_IMPLEMENTATION_CHECKLIST.md`.
   - Ghi nhật ký + cập nhật số liệu tiến độ trong `docs/PROGRESS.md`.
   - Ghi mục nghiệm thu chi tiết (Kỳ vọng vs. Thực tế + lệnh/bước test) vào `docs/RESULT.md` *(file local nằm trong `.gitignore`, không `git add -f`)*.
