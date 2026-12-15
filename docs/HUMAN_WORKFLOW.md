# HUMAN_WORKFLOW.md — Hướng dẫn Quy trình Làm việc với Coding Agent

Tài liệu này dành cho **người phát triển (bạn)** để vận hành quy trình vibe code theo chuẩn **Spec-Kit** một cách có kỷ luật, tránh AI code lan man hoặc lệch nghiệp vụ.

---

## 1. Quy trình làm việc 5 bước cho mỗi Task

Mỗi khi muốn triển khai một phần việc trong `docs/07_IMPLEMENTATION_CHECKLIST.md`:

1. **Chọn đúng 1 Task nhỏ** thuộc **Active Milestone** trong `PRODUCT_VISION.md` (tách riêng `INFRA-xx`, `BE-xx`, hoặc `FE-xx`).
   * *Ví dụ prompt:* `"Lên plan cho task INFRA-01"` hoặc `"Lên plan cho task BE-01"`.
2. **Đọc & rà soát bản PLAN của AI** (AI chưa được phép sửa code ở bước này):
   * Kiểm tra mục tiêu, các quy tắc `BRxx` áp dụng, danh sách file `[NEW]`/`[MOD]`, **ước lượng số dòng code** (mục tiêu `~200–450` dòng/PR; nếu vượt `~500` dòng thì yêu cầu AI chẻ Sub-task `.1`, `.2` theo nguyên tắc *Dependency-First* hoặc *Interface + No-op Stub* để mọi PR đều compile sạch), tên nhánh dự kiến tách từ `develop` và lệnh verification.
   * Nếu thấy lệch ý hoặc thừa phạm vi, yêu cầu AI sửa lại Plan ngay.
3. **Duyệt Plan:** Gõ **`Approve`** (hoặc *"duyệt, triển khai đi"*).
4. **AI Implement & Verify trên nhánh riêng:**
   * AI tạo nhánh từ `develop` (vd `feat/BE-01-auth-session`), code đúng các file trong Plan, chạy lệnh kiểm tra (`make verify` / `go test` / `npm run build`).
   * AI trả báo cáo đối chiếu **Kỳ vọng vs. Kết quả thực tế**, cập nhật `docs/PROGRESS.md`, đánh dấu `[x]` vào `docs/07_IMPLEMENTATION_CHECKLIST.md`, và ghi hướng dẫn test + kết quả nghiệm thu vào **`docs/RESULT.md`** *(file local, không đưa lên Git)*.
5. **Bạn review & quyết định Git:**
   * AI **không bao giờ tự commit, merge hay push**.
   * Sau khi bạn kiểm tra xong, bạn tự (hoặc ra lệnh rõ cho AI) commit theo chuẩn Conventional Commits, merge vào `develop`, và push khi cần.

---

## 2. Mô hình nhánh Git (`develop` mặc định, `main` release cuối)

```text
main (Release cuối cùng / Giao nộp)
  ▲
  │  merge khi chốt mốc lớn / hoàn thiện đồ án
  │
develop (Nhánh phát triển mặc định)
  ├── feat/INFRA-01-docker-setup
  ├── feat/BE-01-auth-session
  ├── feat/FE-01-layout-auth
  ├── fix/<mo-ta-ngan>
  ├── refactor/<mo-ta-ngan>
  └── docs/<mo-ta-ngan>

main ──► hotfix/<mo-ta-ngan> ──► merge lại cả main và develop
```

* **Luật an toàn:** Không bao giờ code/commit trực tiếp lên `main` hay `develop`; không bao giờ `force push` hay viết lại lịch sử nhánh chung.

---

## 3. Cách gắn ngữ cảnh (`@file`) khi prompt để AI code chuẩn nhất

* **Làm task Backend (`BE-xx`):** AI sẽ đọc `AGENTS.md` + `PRODUCT_VISION.md` + `docs/PROGRESS.md` + `docs/02_BUSINESS_RULES_AND_FLOWS.md` + `docs/05_API_CONTRACT.md` + `backend/migrations/000001_init.up.sql`.
* **Làm task Frontend (`FE-xx`):** AI sẽ đọc `AGENTS.md` + `PRODUCT_VISION.md` + `docs/PROGRESS.md` + `docs/05_API_CONTRACT.md` + `docs/06_UI_UX_AND_SCREENS.md`.
* **Nguyên tắc đồng bộ BE ↔ FE:** Mọi JSON request/response đều dùng **`snake_case`**. Nếu một task `BE` cần thêm/đổi trường JSON, phải cập nhật `docs/05_API_CONTRACT.md` trước khi mở task `FE` tương ứng.

---

## 4. Chuyển Milestone & Thứ tự ưu tiên
* Luôn hoàn thành **Pha 1 (MVP)** (`M01` → `M05`) để có một sản phẩm đặt sân chạy mượt end-to-end trước.
* Khi hoàn thành toàn bộ task trong Active Milestone hiện tại, cập nhật mục `Active Milestone` trong `PRODUCT_VISION.md` sang milestone kế tiếp rồi mới làm tiếp.
* Sau khi xong Pha 1 (MVP), mới triển khai **Pha 2 (Mở rộng)** (`M06` → `M08`).
