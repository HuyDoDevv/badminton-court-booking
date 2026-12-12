# 02. QUY TẮC NGHIỆP VỤ (`BR01–BR63`) & MÁY TRẠNG THÁI

> Đây là bộ luật bắt buộc cho tầng `Service` của Backend. Mọi kiểm tra đều phải thực thi phía máy chủ.

## 1. Sân, Khung giờ & Bảng giá
* **Giờ hoạt động & Slot (`BR04, BR05`):** Mặc định `05:00–23:00`, đơn vị đặt **60 phút** (18 khung giờ/sân/ngày).
* **Phạm vi ngày đặt (`BR03, BR06, BR31, BR41`):**
  * Không đặt trong quá khứ.
  * Đặt trước **tối thiểu 60 phút** tính đến `MIN(start_at)` của đơn.
  * Đặt trước **tối đa 7 ngày** theo **ngày lịch Việt Nam (`Asia/Ho_Chi_Minh`)**: từ hôm nay `D` đến `D+7` (= 8 ngày lịch).
* **Cấu trúc đơn (`BR09, BR10, BR23, BR51`):** **1 đơn chỉ trong 1 ngày**, được chọn nhiều sân & nhiều khung giờ; tổng tiền = tổng `unit_price` của các lượt; không đặt cố định hằng tuần.
* **Bảng giá (`BR27, BR53, BR58`):**
  * Không tìm thấy `price_rules` hợp lệ cho khung giờ nào → **không cho đặt** khung giờ đó và tạo thông báo cảnh báo Admin.
  * Lưu snapshot `unit_price` vào `booking_details` lúc tạo đơn; sửa bảng giá không ảnh hưởng đơn cũ.
  * Nếu giá vừa thay đổi giữa lúc khách xem và lúc bấm xác nhận → báo giá mới, yêu cầu khách xác nhận lại.
  * Admin chỉ được chỉnh **giá thuê** và **giờ hoạt động** qua UI; các chính sách còn lại cấu hình ở `system_settings`.
* **Bảo trì (`BR07, BR30`):** Không đặt sân đang bảo trì; từ chối tạo bảo trì thường nếu trùng với đơn còn hiệu lực.

## 2. Đặt sân, Giữ chỗ & Thanh toán
* **Đặt hộ (`BR02, BR24`):** Khách tự đặt phải đăng nhập. Staff/Admin được đặt hộ khách chưa có tài khoản (`customer_id = NULL`, bắt buộc lưu `contact_name`, `contact_phone`, `created_by_user_id`, `booking_source = 'STAFF'`).
* **Giữ chỗ 15 phút (`BR15, BR16`):**
  * Tạo đơn thành công → `status = PENDING_PAYMENT`, giữ chỗ **15 phút theo thời gian thực**.
  * Hết 15 phút mà chưa gửi thông tin chuyển khoản → `EXPIRED` & giải phóng `court_slots` về `AVAILABLE` (Scheduler quét mỗi phút + kiểm tra thời gian thực khi tạo đơn mới).
* **Thanh toán & Xác minh (`BR11–BR14, BR17, BR18, BR36, BR49`):**
  * Thanh toán trước **100%** qua chuyển khoản ngân hàng; nhân viên xác minh thủ công; đủ tiền hợp lệ → hệ thống **tự động chuyển `CONFIRMED`**.
  * Vẫn cho đặt 24/7, nhưng **mục tiêu xác minh 30 phút** chỉ tính trong giờ hỗ trợ **05:00–23:00** (ví dụ gửi 22:50 → hạn 05:20 hôm sau; gửi 23:30 → hạn 05:30 hôm sau).
  * Quá 30 phút hoặc đã đến giờ sân mà chưa xác minh → **cảnh báo Staff (ưu tiên khi đến giờ), KHÔNG tự giải phóng sân**, không cho check-in khi chưa xác minh.
* **Đối soát ngoại lệ (`BR37, BR42–BR44, BR57, BR59`):**
  * Một đơn được nhận nhiều giao dịch thu (`payment_transactions`) và nhiều yêu cầu hoàn (`refund_requests`); tổng tiền tính từ giao dịch thực tế.
  * **Thiếu tiền / không tìm thấy giao dịch (`BR43, BR59`):** Cho khách bổ sung trong 30 phút kể từ lúc thông báo, **chặn trần bởi giờ bắt đầu sân**:
    `additional_payment_due_at = MIN(notified_at + 30 phút, earliest_start_at)`.
    Quá hạn vẫn thiếu → nhân viên chốt đối soát, kết thúc đơn và hoàn lại phần đã nhận.
  * **Thừa tiền (`BR37`):** Xác nhận đơn `CONFIRMED` và tạo `refund_requests` cho phần chênh lệch.
  * **Chuyển tiền sau khi đơn đã `EXPIRED` / `CANCELLED` (`BR42`):** Không tự khôi phục đơn; đối soát và hoàn 100% số tiền nhận được.
  * **Xác minh đủ tiền sau khi đã qua giờ bắt đầu sân (`BR44`):** Staff trao đổi khách — cho dùng thời gian còn lại nếu đồng ý, ngược lại hoàn tiền (không tự xác nhận hồi tố).

## 3. Hủy đơn & Hoàn tiền
* **Không đổi lịch trực tiếp (`BR22`), khách không tự hủy 1 phần (`BR21`).**
* **Hủy đơn `PENDING_PAYMENT` (`BR39`):** Cho hủy và giải phóng sân ngay nếu khách xác nhận chưa chuyển tiền và chưa gửi thông tin thanh toán (không tạo hoàn tiền).
* **Hủy đơn `CONFIRMED` (`BR19, BR20, BR34, BR48, BR60`):**
  * Khách được hủy toàn bộ phần còn hiệu lực nếu còn **ít nhất 120 phút (2 giờ)** trước `MIN(start_at)` của **các chi tiết còn hiệu lực (`CONFIRMED`)** (`BR60`) → hoàn **100%**.
  * Staff/Admin được hủy thay khách sau khi xác minh mã đơn + SĐT + liên hệ qua `contact_phone`, ghi `audit_logs` (vẫn tuân thủ mốc 120 phút).
* **Admin hủy do sự cố (`BR38, BR45, BR61`):**
  * Chỉ Admin được thực hiện, **không áp dụng mốc 2 giờ**, được hủy **riêng các chi tiết bị ảnh hưởng** (giữ nguyên các lượt còn lại).
  * Nếu sự cố xảy ra ngay giữa lượt đang chơi (`IN_USE`) → **hoàn 100%** lượt bị gián đoạn, chuyển `IN_USE → CANCELLED` có gắn `incident_id`, giữ nguyên `check_in_at` (`BR61`).
* **Hoàn tiền (`BR32, BR47, BR63`):**
  * Thời hạn hoàn: **24 giờ** kể từ lúc có yêu cầu hợp lệ và **đủ thông tin tài khoản nhận** (`eligible_at`).
  * Với khách đặt hộ không có tài khoản (`customer_id = NULL`), Staff/Admin được nhập/cập nhật tài khoản ngân hàng nhận hoàn thay cho khách sau khi xác minh qua `contact_phone` + ghi `audit_logs` (`BR63`).
  * **Bất biến tài chính:** `tổng(refund_transactions) + tổng(refund_requests đang PENDING/PROCESSING) <= tổng(payment_transactions)`.

## 4. Nhận sân, Sử dụng & Tổng hợp trạng thái đơn
* **Check-in / Check-out / No-show (`BR25, BR33, BR35, BR52, BR56, BR62`):**
  * Theo dõi riêng từng `booking_details`, lưu `check_in_at` và `check_out_at` để tính tỷ lệ sử dụng thực tế.
  * Khách đã xác nhận nhưng đến muộn → dùng thời gian còn lại, không kéo dài, không hoàn tiền (`BR52`).
  * Khi Staff bấm hoàn thành (`CompleteUsage`) lúc hết lượt mà chưa có `check_out_at` → hệ thống tự điền `check_out_at = end_at` (`BR62`); luôn đảm bảo `check_in_at <= check_out_at <= end_at`.
  * `NO_SHOW` chỉ ghi nhận **sau khi kết thúc lượt** mà khách không đến; **không hoàn tiền** (`BR25, BR33`).
* **Công thức tổng hợp `bookings.status` từ `booking_details` (`BR46`):**
  * Nếu vẫn còn lượt chưa kết thúc: đã có lượt `IN_USE` hoặc đã có lượt `COMPLETED` → `IN_USE`; ngược lại → `CONFIRMED`.
  * Khi **tất cả chi tiết đã kết thúc**:
    * Có ít nhất 1 `COMPLETED` → **`COMPLETED`**
    * Tất cả `NO_SHOW` → **`NO_SHOW`**
    * Tất cả `CANCELLED` → **`CANCELLED`**
    * Hỗn hợp `CANCELLED` và `NO_SHOW` → **`CLOSED`**

## 5. Vòng đời trạng thái các thực thể chính

| Thực thể | Các giá trị `status` hợp lệ |
| :--- | :--- |
| `bookings` | `PENDING_PAYMENT`, `PENDING_VERIFICATION`, `CONFIRMED`, `IN_USE`, `COMPLETED`, `CANCELLED`, `EXPIRED`, `NO_SHOW`, `CLOSED` |
| `booking_details` | `RESERVED`, `CONFIRMED`, `IN_USE`, `COMPLETED`, `NO_SHOW`, `CANCELLED`, `EXPIRED` |
| `court_slots` | `AVAILABLE`, `HELD`, `BOOKED`, `IN_USE`, `BLOCKED` |
| `payment_submissions` | `PENDING`, `REVIEWED`, `NEEDS_CORRECTION` |
| `payment_reconciliations` | `OPEN`, `WAITING_TOPUP`, `RESOLVED`, `CLOSED` |
| `refund_requests` | `PENDING`, `PROCESSING`, `COMPLETED`, `REQUIRES_REVIEW` |
