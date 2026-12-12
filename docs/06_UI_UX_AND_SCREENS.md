# 06. THIẾT KẾ GIAO DIỆN (UI/UX, SITEMAP & MÀN HÌNH)

## 1. Nguyên tắc giao diện chung
* Dùng `ReactJS + TypeScript + Tailwind CSS`, thiết kế gọn gàng, rõ ràng, responsive tốt trên desktop & mobile.
* Tông màu gợi ý: Xanh lá cầu lông (`emerald-600`) làm màu hành động chính + Xanh navy (`slate-900` / `#172554`) cho sidebar quản trị + nền sáng (`slate-50`).
* Tách 3 layout rõ ràng: `PublicLayout` (Top navbar), `StaffLayout` (Sidebar vận hành), `AdminLayout` (Sidebar quản trị, kế thừa toàn bộ mục của Staff).

## 2. Sitemap & Đặc tả các màn hình trọng tâm

### A. Cổng Khách hàng (Public & Customer)
1. **`/` (Trang chủ):** Giới thiệu cơ sở, danh sách 5 sân (`GET /courts`), giờ mở cửa (`05:00–23:00`), nút "Đặt sân ngay".
2. **`/booking` (Lưới đặt sân trực tuyến — Màn hình quan trọng nhất):**
   * Thanh chọn ngày giới hạn đúng 8 ngày lịch (`D` đến `D+7`).
   * Bảng ma trận: hàng = **Sân (`S1..S5`)**, cột (hoặc hàng dọc trên mobile) = **18 khung giờ (`05:00–23:00`)**. Mỗi ô hiển thị trạng thái + giá (vd `100k`).
   * Cho phép click chọn nhiều ô trống trên cùng 1 ngày (có thể khác sân).
   * Panel tóm tắt bên phải/dưới: danh sách các lượt đã chọn, tổng tiền tạm tính (`POST /bookings/quote`), nút **"Xác nhận đặt sân"** (nếu chưa đăng nhập → chuyển `/login` rồi quay lại).
3. **`/bookings/:id` (Chi tiết đơn & Thanh toán):**
   * Khi `PENDING_PAYMENT`: hiển thị **đồng hồ đếm ngược 15 phút** (`hold_expires_at`), thông tin tài khoản ngân hàng nhận tiền, nội dung chuyển khoản (`code`), form gửi mã giao dịch + upload ảnh biên lai (`POST /bookings/:id/payment-submissions`), nút **"Hủy đơn chưa chuyển tiền"**.
   * Khi `PENDING_VERIFICATION`: hiển thị thông báo đang chờ nhân viên xác minh (mục tiêu 30p trong giờ hỗ trợ `05:00–23:00`).
   * Khi `CONFIRMED`: hiển thị chi tiết từng lượt, nút **"Hủy toàn bộ đơn"** (chỉ bật khi còn ≥ 120 phút trước lượt `CONFIRMED` sớm nhất; bấm hủy sẽ mở modal nhập thông tin STK nhận hoàn tiền).
4. **`/my-bookings`, `/profile`, `/notifications`, `/login`, `/register`, `/forgot-password`, `/reset-password`.**

### B. Cổng Nhân viên (`/staff/...`)
1. **`/staff/dashboard`:** 4 thẻ KPI nhanh (Đơn chờ xác minh — highlight đỏ nếu quá 30p hoặc sắp đến giờ sân; Lượt sắp check-in; Yêu cầu hoàn sắp quá hạn 24h; Số lượt đã đặt hôm nay).
2. **`/staff/bookings` & `/staff/bookings/new`:** Bảng lọc đơn theo ngày/trạng thái/SĐT; màn hình đặt hộ (tìm khách theo SĐT hoặc nhập `contact_name` + `contact_phone` cho khách vãng lai, dùng lại component `CourtGrid`).
3. **`/staff/payments` (`PaymentVerify` — gộp cả đối soát):**
   * Danh sách đơn chờ xác minh (xếp ưu tiên đơn gần giờ sân lên đầu).
   * Click vào đơn mở Drawer/Modal: bên trái hiển thị ảnh biên lai (`GET /staff/evidence/:submissionId`) & thông tin đơn; bên phải là form duy nhất cho Staff chọn kết quả sau khi kiểm tra app ngân hàng:
     * **Đủ tiền** → nhập mã GD ngân hàng, số tiền, thời điểm nhận → gọi `verify-payment`.
     * **Thiếu / Không thấy tiền / Thừa tiền / Chuyển muộn (P2)** → nhập số tiền thực nhận & ghi chú → gọi `reconcile` (toàn bộ xử lý `payment_reconciliations` do Backend lo).
4. **`/staff/check-in`:** Danh sách các lượt `booking_details` trong ngày theo giờ chơi, có nút thao tác nhanh trên từng lượt: **Nhận sân (Check-in)**, **Hoàn thành (Check-out)**, **Vắng mặt (No-show)**.
5. **`/staff/refunds`:** Danh sách yêu cầu hoàn (hiển thị đếm ngược hạn 24h). Hỗ trợ 3 bước: *Nhập/sửa STK thay khách đặt hộ* (`BR63`) → *Nhận xử lý (Claim)* → *Nhập mã GD đã chuyển hoàn*.
6. **`/staff/maintenances`:** Danh sách & form tạo lịch bảo trì theo sân + khung giờ.

### C. Cổng Quản trị (`/admin/...`)
1. **`/admin/courts`**, **`/admin/prices`**, **`/admin/operating-hours`:** Form CRUD chuẩn, hiển thị rõ cảnh báo nếu thiếu giá hoặc chồng lấn quy tắc giá.
2. **`/admin/incidents` (P2):** Chọn sân & khoảng thời gian sự cố → xem trước danh sách các lượt `booking_details` bị ảnh hưởng → nhập lý do & xác nhận hủy + hoàn 100%.
3. **`/admin/users`:** Danh sách khách hàng & nhân viên, nút tạo Staff mới, nút khóa/mở tài khoản.
4. **`/admin/reports`:** Chọn khoảng ngày (`from`, `to`) → thẻ tổng quan + biểu đồ `Recharts` (Doanh thu nhận/hoàn/ròng, Số đơn theo trạng thái, Tỷ lệ đặt vs. Tỷ lệ dùng thực tế, Hoàn tiền).
5. **`/admin/audit-logs`:** Bảng lọc nhật ký thao tác nhạy cảm (`entity_type`, `actor`, `date`), click dòng xem chi tiết `old_data` vs `new_data`.

## 3. Quy ước màu sắc Tailwind CSS (nhất quán toàn app)
* **Ô khung giờ trên Lưới đặt sân:**
  * `AVAILABLE`: `bg-white border-emerald-400 hover:bg-emerald-50 text-slate-800`
  * Đang chọn (UI): `bg-emerald-600 text-white border-emerald-700`
  * `HELD`: `bg-amber-100 text-amber-800 border-amber-300 cursor-not-allowed`
  * `BOOKED` / `IN_USE`: `bg-slate-200 text-slate-600 border-slate-300 cursor-not-allowed`
  * `BLOCKED` (Bảo trì / Sự cố / Quá giờ / Thiếu giá): `bg-rose-50 text-rose-600 border-rose-200 cursor-not-allowed`
* **Badge trạng thái đơn (`StatusBadge`):**
  * `PENDING_PAYMENT`: `amber` | `PENDING_VERIFICATION`: `orange` | `CONFIRMED`: `blue` | `IN_USE`: `indigo` | `COMPLETED`: `emerald` | `CANCELLED` / `EXPIRED`: `slate` | `NO_SHOW` / `CLOSED`: `rose`.
