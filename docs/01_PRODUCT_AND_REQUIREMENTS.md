# 01. YÊU CẦU KHÁCH HÀNG, PHẠM VI & PHÂN QUYỀN

## 1. Bối cảnh & Mục tiêu sản phẩm
* **Tên hệ thống:** Hệ thống đặt sân cầu lông trực tuyến (*Online Badminton Court Booking System*).
* **Quy mô:** **01 cơ sở duy nhất**, khởi tạo **5 sân** (`S1–S5`), Admin có thể thêm sân mới không giới hạn cứng.
* **Vấn đề cần giải quyết:** Thay thế việc đặt sân qua điện thoại/Zalo/Excel dễ trùng lịch, khó đối soát chuyển khoản và thiếu thống kê bằng website đặt sân 24/7.

## 2. Phạm vi dự án
* **TRONG PHẠM VI (Phải làm):**
  * Đăng ký, đăng nhập/xuất, quên mật khẩu (email link 1 lần), quản lý hồ sơ, phân quyền RBAC.
  * Xem sân, tra cứu lịch trống theo ngày (`5 sân × 18 khung giờ`), xem giá thuê.
  * Đặt sân trực tuyến (nhiều sân, nhiều khung giờ trong 1 ngày), đặt sân hộ khách vãng lai (chưa có tài khoản).
  * Thanh toán trước 100% qua chuyển khoản ngân hàng (không nối API ngân hàng), gửi minh chứng, Staff xác minh thủ công & đối soát thiếu/thừa/muộn.
  * Hủy đơn, hoàn tiền thủ công (hạn 24h), Admin hủy riêng lượt bị ảnh hưởng do sự cố.
  * Nhận sân (check-in), hoàn thành (check-out), đánh dấu vắng mặt (no-show).
  * Quản lý sân, bảng giá, giờ hoạt động, lịch bảo trì, khách hàng, nhân viên, phân quyền.
  * Thông báo trực tiếp trên website, nhật ký thao tác nhạy cảm (`audit_logs`), báo cáo thống kê (doanh thu, số đơn, hiệu suất, hoàn tiền).
* **NGOÀI PHẠM VI (Tuyệt đối KHÔNG tự ý thêm):**
  * Nhiều cơ sở/chi nhánh, giải đấu, tìm bạn chơi/ghép kèo, bán nước/phụ kiện, quản lý kho, tính lương.
  * App mobile Android/iOS riêng, đặt cố định hằng tuần, đổi lịch trực tiếp, tích hợp cổng thanh toán/API ngân hàng tự động, gửi SMS/email thông báo nghiệp vụ (email chỉ dùng cho quên mật khẩu).

## 3. Actor & Ma trận phân quyền (RBAC)
* `Guest`: Trạng thái chưa đăng nhập (không lưu thành Role trong DB).
* `Customer` (`role_id = 1`): Khách hàng đã đăng ký. Chỉ thao tác trên **đơn và thông báo của chính mình**.
* `Staff` (`role_id = 2`): Nhân viên vận hành sân.
* `Admin` (`role_id = 3`): Chủ sân. **Kế thừa toàn bộ quyền vận hành của Staff** + quyền quản trị, báo cáo và hủy do sự cố.

| Nhóm chức năng | Guest | Customer | Staff | Admin |
| :--- | :---: | :---: | :---: | :---: |
| Đăng ký, đăng nhập, quên mật khẩu (`UC01, UC02, UC04`) | Có | — | — | — |
| Hồ sơ, đổi mật khẩu, đăng xuất, thông báo (`UC03, UC05, UC06, UC40`) | — | Có | Có | Có |
| Xem sân, lịch trống, giá thuê (`UC07–UC09`) | Có | Có | Có | Có |
| Tự đặt sân trực tuyến, lịch sử đặt của mình (`UC10, UC11`) | — | Có | — | — |
| Xem chi tiết đơn, thông tin/gửi CK, hủy đơn đúng quyền (`UC12, UC13, UC15, UC16`) | — | Đơn mình | Có | Có |
| Đặt hộ, quản lý đơn, xác minh tiền/đối soát, hoàn tiền, tra cứu GD (`UC14, UC17–UC20`) | — | — | Có | Có |
| Check-in, hoàn thành, vắng mặt, quản lý bảo trì (`UC21–UC24`) | — | — | Có | Có |
| Quản lý sân, giá, giờ, khách, nhân viên, phân quyền (`UC25–UC30`) | — | — | — | Có |
| Báo cáo doanh thu, số đơn, hiệu suất, hoàn tiền, hủy sự cố, audit log (`UC31–UC34, UC39`) | — | — | — | Có |

## 4. Tóm tắt 36 Yêu cầu chức năng (FR01–FR36)
* **Tài khoản:** `FR01` Đăng ký, `FR02` Đăng nhập/xuất, `FR03` Quên mật khẩu, `FR04` Hồ sơ & đổi MK.
* **Tra cứu & Đặt sân:** `FR05` Xem sân, `FR06` Tra cứu giờ trống, `FR07` Xem giá, `FR08` Đặt sân online, `FR09` Tính tổng tiền, `FR11` Lịch sử đặt, `FR12` Chi tiết đơn, `FR13` Hủy đơn, `FR14` Quản lý lịch đặt, `FR15` Đặt hộ.
* **Thanh toán & Hoàn tiền:** `FR10` Thanh toán/gửi CK, `FR16` Xác minh thanh toán, `FR27` Xử lý hoàn tiền, `FR28` Tra cứu giao dịch.
* **Sử dụng sân:** `FR17` Check-in, `FR29` Hoàn thành/Check-out, `FR30` Vắng mặt (`NO_SHOW`).
* **Quản trị & Vận hành:** `FR18` Sân, `FR19` Giá thuê, `FR20` Giờ hoạt động, `FR21` Bảo trì, `FR22` Khách hàng, `FR23` Nhân viên, `FR24` Tài khoản & phân quyền, `FR35` Hủy do sự cố (Admin), `FR36` Thông báo website.
* **Tự động (Scheduler):** `FR33` Hết hạn giữ chỗ 15 phút, `FR34` Cảnh báo quá hạn xác minh 30 phút / đến giờ sân.
* **Thống kê:** `FR25` Doanh thu, `FR26` Hiệu suất sân, `FR31` Số lượng đơn, `FR32` Hoàn tiền.

## 5. Yêu cầu phi chức năng cốt lõi (NFR01–NFR10)
* `NFR01`: Phản hồi thao tác thường ≤ 3 giây.
* `NFR02–03`: Mật khẩu băm BCrypt; kiểm tra Auth + RBAC + quyền sở hữu ở máy chủ; bảo vệ file minh chứng riêng tư & token 1 lần.
* `NFR04`: Toàn vẹn tuyệt đối, không trùng lịch dưới truy cập đồng thời.
* `NFR05–07`: Hỗ trợ đặt 24/7, giao diện trực quan, responsive desktop/tablet/mobile.
* `NFR08–10`: Kiến trúc Modular Monolith dễ bảo trì/mở rộng, có sao lưu phục hồi PostgreSQL.
