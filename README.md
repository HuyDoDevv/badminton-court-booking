# Hệ thống Đặt sân Cầu lông Trực tuyến (Online Badminton Court Booking System)

Đồ án môn **Công nghệ phần mềm** — Xây dựng nền tảng web quản lý và đặt sân cầu lông trực tuyến cho **01 cơ sở kinh doanh** có nhiều sân (khởi tạo 5 sân, hỗ trợ quản trị viên mở rộng thêm sân mới).

---

## 1. Bài toán & Vấn đề cần giải quyết

Trong mô hình vận hành sân cầu lông truyền thống (đặt sân qua điện thoại, Zalo, Facebook và ghi chép bằng sổ tay hoặc Excel), cơ sở và người chơi thường gặp nhiều hạn chế:
* **Phụ thuộc nhân viên & chậm phản hồi:** Khách không thể tự tra cứu lịch trống và đặt sân 24/7.
* **Dễ trùng lịch, thất lạc dữ liệu:** Khi nhiều khách cùng đặt một khung giờ cao điểm hoặc khi ghi chép thủ công.
* **Khó đối soát thanh toán & hoàn tiền:** Chuyển khoản qua nhiều nguồn không gắn với mã đơn, dễ sót hoặc xác minh nhầm.
* **Thiếu minh bạch khi hủy/bảo trì & thiếu thống kê:** Khó theo dõi doanh thu thực nhận, số tiền hoàn và hiệu suất sử dụng sân thực tế.

## 2. Mục tiêu & Phạm vi hệ thống

* **Mục tiêu:** Tin học hóa trọn vẹn quy trình tra cứu lịch trống, đặt sân trực tuyến 24/7, chống trùng lịch nguyên tử ở tầng cơ sở dữ liệu, quản lý đối soát chuyển khoản/hoàn tiền minh bạch và cung cấp báo cáo vận hành trực quan.
* **Trong phạm vi:** Quản lý tài khoản & phân quyền (`Customer`, `Staff`, `Admin`), quản lý sân, bảng giá theo khung giờ/thứ, giờ hoạt động (`05:00–23:00`), đặt sân trực tuyến (nhiều sân/khung giờ trong 1 ngày), đặt hộ khách vãng lai, giữ chỗ 15 phút, thanh toán chuyển khoản xác minh thủ công & đối soát, hủy sân & hoàn tiền, nhận sân/hoàn thành/vắng mặt, bảo trì & xử lý sự cố, thông báo trên website, nhật ký thao tác và thống kê báo cáo.
* **Ngoài phạm vi:** Nhiều cơ sở, tổ chức giải đấu, tìm bạn chơi, bán nước/phụ kiện, quản lý kho/lương, ứng dụng di động riêng, đặt cố định hằng tuần, đổi lịch trực tiếp, tích hợp API ngân hàng tự động.

## 3. Các chức năng chính theo vai trò

* **Khách hàng (`Customer` / `Guest`):**
  * Xem danh sách sân, bảng giá và tra cứu lưới khung giờ trống (`5 sân × 18 khung giờ`, đặt trước tối thiểu 60 phút và tối đa 7 ngày lịch).
  * Đặt nhiều sân/khung giờ trong cùng một ngày, giữ chỗ 15 phút, gửi thông tin & biên lai chuyển khoản, theo dõi trạng thái đơn và hủy đơn đúng hạn (trước ≥ 2 giờ, hoàn 100%).
* **Nhân viên (`Staff`):**
  * Đặt sân hộ khách chưa có tài khoản, tra cứu & quản lý danh sách đơn.
  * Xác minh thanh toán chuyển khoản, xử lý đối soát thiếu/thừa/muộn và xử lý hoàn tiền trong hạn 24 giờ.
  * Ghi nhận nhận sân (check-in), hoàn thành (check-out), vắng mặt (no-show) theo từng lượt và quản lý lịch bảo trì sân.
* **Quản trị viên (`Admin` — kế thừa toàn bộ quyền của `Staff`):**
  * Quản lý danh mục sân, quy tắc giá thuê, giờ hoạt động, tài khoản khách hàng/nhân viên và phân quyền.
  * Xử lý sự cố cơ sở (hủy riêng các lượt bị ảnh hưởng & hoàn 100%).
  * Theo dõi báo cáo doanh thu, số lượng đơn, hiệu suất đặt & sử dụng thực tế, giao dịch hoàn tiền và nhật ký thao tác.

## 4. Công nghệ & Kiến trúc hệ thống

| Thành phần | Công nghệ sử dụng |
| :--- | :--- |
| **Frontend** | ReactJS, TypeScript, Tailwind CSS, Vite, React Router, Axios, Recharts |
| **Backend** | Go, Gin, GORM (Kiến trúc **Modular Monolith**: `Handler → Service → Repository → Database`) |
| **Cơ sở dữ liệu** | PostgreSQL 17 (`golang-migrate`, 22 bảng / 40 khóa ngoại, Row Lock + Partial Unique Index chống trùng lịch) |
| **Xác thực & Hạ tầng** | Session PostgreSQL + HttpOnly Cookie, Cron Scheduler nội bộ, Docker Compose (`PostgreSQL 17` + `Mailpit`) |

## 5. Cấu trúc thư mục dự án

```text
badminton-court-booking/
├── backend/                  # Mã nguồn Backend (Go + Gin + GORM)
│   ├── cmd/
│   │   ├── server/           # Entry point HTTP Server & Scheduler
│   │   └── seed/             # Script khởi tạo dữ liệu mẫu
│   ├── internal/             # Các module nghiệp vụ (auth, court, pricing, booking, payment, refund, usage, ...)
│   ├── migrations/           # SQL Migration PostgreSQL 17 (22 bảng, 40 khóa ngoại)
│   └── tests/                # Kiểm thử tích hợp cơ sở dữ liệu
├── frontend/                 # Mã nguồn Frontend (ReactJS + TypeScript + Tailwind CSS)
│   └── src/
└── docs/                     # Tài liệu phân tích yêu cầu, thiết kế hệ thống & sơ đồ ERD
    ├── diagrams/             # Sơ đồ ERD vật lý (Draw.io)
    └── reference/            # Tài liệu đặc tả tổng hợp đồ án
```
