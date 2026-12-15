import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { ToastProvider } from "./components/ui/ToastProvider";
import { GlobalTooltip } from "./components/ui/Tooltip";
import { AuthProvider } from "./contexts/AuthContext";
import { AdminLayout, StaffLayout } from "./layouts/ConsoleLayout";
import { PublicLayout } from "./layouts/PublicLayout";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { NotificationsPage } from "./pages/account/NotificationsPage";
import { ProfilePage } from "./pages/account/ProfilePage";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { ResetPasswordPage } from "./pages/auth/ResetPasswordPage";
import { ErrorPage } from "./pages/errors/ErrorPage";
import { DesignSystemPage } from "./pages/system/DesignSystemPage";

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <GlobalTooltip />
        <Routes>
            {/* Public & Customer Layout */}
            <Route element={<PublicLayout />}>
              <Route
                path="/"
                element={
                  <PlaceholderPage
                    title="Trang chủ — Sân cầu lông Lông Vũ"
                    taskId="FE-03"
                    description="Hero, sơ đồ 5 sân trực tiếp, bảng giá, quy trình 5 bước và chính sách."
                  />
                }
              />
              <Route
                path="/booking"
                element={
                  <PlaceholderPage
                    title="Lưới đặt sân trực tuyến 5×18 (Slider 14 ngày)"
                    taskId="FE-03"
                    description="Ma trận 5 sân × 18 khung giờ, slider 14 ngày mượt, vé tạm tính và modal giữ chỗ 15 phút."
                  />
                }
              />
              <Route
                path="/bookings/:id"
                element={
                  <ProtectedRoute>
                    <PlaceholderPage
                      title="Chi tiết đơn & Thanh toán chuyển khoản"
                      taskId="FE-04"
                      description="Đếm ngược giữ chỗ 15p, VietQR, gửi biên lai, xác minh và hủy đơn hoàn 100%."
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute>
                    <PlaceholderPage
                      title="Đơn đặt sân của tôi"
                      taskId="FE-04"
                      description="Lịch sử đặt sân lọc theo trạng thái và thao tác thanh toán / hủy đơn."
                    />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/design-system" element={<DesignSystemPage />} />
            </Route>

            {/* Auth bare pages */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Staff Operations Portal (Staff & Admin) */}
            <Route
              path="/staff"
              element={
                <ProtectedRoute allowedRoles={["STAFF", "ADMIN"]}>
                  <StaffLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/staff/dashboard" replace />} />
              <Route
                path="dashboard"
                element={
                  <PlaceholderPage
                    title="Tổng quan ca vận hành"
                    taskId="FE-05"
                    description="4 thẻ KPI cảnh báo quá 30p/hạn 24h, timeline 5 sân và hàng đợi ưu tiên."
                  />
                }
              />
              <Route
                path="bookings"
                element={
                  <PlaceholderPage
                    title="Quản lý đơn đặt sân"
                    taskId="FE-05"
                    description="Tìm kiếm, lọc trạng thái/nguồn, phân trang và hủy thay khách."
                  />
                }
              />
              <Route
                path="bookings/new"
                element={
                  <PlaceholderPage
                    title="Đặt sân hộ khách vãng lai (BR24)"
                    taskId="FE-05"
                    description="Đặt hộ khách chưa có tài khoản hoặc tìm theo SĐT."
                  />
                }
              />
              <Route
                path="payments"
                element={
                  <PlaceholderPage
                    title="Xác minh & Đối soát thanh toán"
                    taskId="FE-06"
                    description="Hàng đợi ưu tiên, xem biên lai riêng tư và form gộp Đủ/Thiếu/Thừa/Muộn."
                  />
                }
              />
              <Route
                path="check-in"
                element={
                  <PlaceholderPage
                    title="Nhận sân (Check-in / Check-out / No-show)"
                    taskId="FE-06"
                    description="Vận hành từng lượt chơi trong ngày theo BR25, BR62."
                  />
                }
              />
              <Route
                path="refunds"
                element={
                  <PlaceholderPage
                    title="Xử lý hoàn tiền (hạn 24h)"
                    taskId="FE-07"
                    description="Quy trình 3 bước: Nhập STK thay khách vãng lai (BR63) → Claim → Nhập mã GD."
                  />
                }
              />
              <Route
                path="maintenances"
                element={
                  <PlaceholderPage
                    title="Lịch bảo trì định kỳ"
                    taskId="FE-07"
                    description="Tạo lịch bảo trì theo sân + khung giờ, chặn trùng đơn còn hiệu lực (BR30)."
                  />
                }
              />
            </Route>

            {/* Admin Management Portal (Admin only) */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={["ADMIN"]}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/reports" replace />} />
              <Route
                path="courts"
                element={
                  <PlaceholderPage
                    title="Quản lý sân & Giờ hoạt động"
                    taskId="FE-08"
                    description="CRUD sân S1–S5+ và giờ mở cửa theo thứ."
                  />
                }
              />
              <Route
                path="prices"
                element={
                  <PlaceholderPage
                    title="Cấu hình bảng giá (BR27)"
                    taskId="FE-08"
                    description="Quy tắc giá thuê và thanh kiểm tra độ phủ 18 khung giờ."
                  />
                }
              />
              <Route
                path="incidents"
                element={
                  <PlaceholderPage
                    title="Xử lý sự cố & Hủy 1 phần (BR61)"
                    taskId="FE-08"
                    description="Xem trước lượt ảnh hưởng kể cả IN_USE và hoàn 100%."
                  />
                }
              />
              <Route
                path="users"
                element={
                  <PlaceholderPage
                    title="Quản lý người dùng & Phân quyền"
                    taskId="FE-08"
                    description="Danh sách khách/nhân viên, tạo Staff mới và khóa/mở tài khoản."
                  />
                }
              />
              <Route
                path="reports"
                element={
                  <PlaceholderPage
                    title="Báo cáo doanh thu & Hiệu suất sân"
                    taskId="FE-08"
                    description="Thực thu, hoàn tiền, doanh thu ròng và hiệu suất đặt vs. thực dùng."
                  />
                }
              />
              <Route
                path="audit-logs"
                element={
                  <PlaceholderPage
                    title="Nhật ký thao tác nhạy cảm (audit_logs)"
                    taskId="FE-08"
                    description="Lọc lịch sử và xem so sánh old_data / new_data."
                  />
                }
              />
            </Route>

            {/* Dedicated Error Pages (không dính sidebar) */}
            <Route path="/401" element={<ErrorPage code={401} />} />
            <Route path="/403" element={<ErrorPage code={403} />} />
            <Route path="/404" element={<ErrorPage code={404} />} />
            <Route path="/500" element={<ErrorPage code={500} />} />
            <Route path="*" element={<ErrorPage code={404} />} />
          </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
