import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/ToastProvider";
import { useAuth } from "../../contexts/AuthContext";
import { authService } from "../../services/authService";
import type { UserRole } from "../../types/domain";
import { AuthShell } from "./AuthShell";

const ROLE_LANDING: Record<UserRole, string> = {
  CUSTOMER: "/booking",
  STAFF: "/staff/dashboard",
  ADMIN: "/admin/reports",
};

export function LoginPage() {
  const { loginAsRole } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("customer@badminton.local");
  const [password, setPassword] = useState("Customer@2026");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const nextUrl = searchParams.get("next");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim() || !email.includes("@")) {
      nextErrors.email = "Vui lòng nhập email hợp lệ.";
    }
    if (password.length < 6) {
      nextErrors.password = "Mật khẩu cần tối thiểu 6 ký tự.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const { role } = await authService.login({ email, password });
      loginAsRole(role);
      toast("Đăng nhập thành công", "Phiên làm việc đã được thiết lập.");
      navigate(nextUrl || ROLE_LANDING[role], { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = (role: UserRole) => {
    loginAsRole(role);
    const label =
      role === "ADMIN" ? "Chủ sân (Admin)" : role === "STAFF" ? "Nhân viên (Staff)" : "Khách hàng";
    toast(`Đã chuyển sang ${label}`, "Dữ liệu đang chạy ở chế độ mock FE.");
    navigate(ROLE_LANDING[role], { replace: true });
  };

  return (
    <AuthShell
      title="Đăng nhập"
      subtitle="Tiếp tục đặt sân hoặc theo dõi các đơn đã giữ chỗ."
      footer={
        <>
          Chưa có tài khoản?{" "}
          <Link to="/register" className="font-semibold text-court-700 hover:underline">
            Tạo tài khoản mới
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="block text-[13px] font-semibold text-ink-2">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ten@email.com"
            className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
              errors.email ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
            }`}
          />
          {errors.email && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#B0233F]">
              <Icon name="alert" size="sm" />
              {errors.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[13px]">
            <label htmlFor="login-password" className="font-semibold text-ink-2">
              Mật khẩu
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-court-700 hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
              errors.password ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
            }`}
          />
          {errors.password && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#B0233F]">
              <Icon name="alert" size="sm" />
              {errors.password}
            </p>
          )}
        </div>

        <Button type="submit" variant="primary" size="lg" block disabled={submitting}>
          {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
          <Icon name="arrowR" size="sm" />
        </Button>

        <hr className="border-t border-dashed border-line-2" />

        <div className="space-y-2">
          <p className="text-xs text-ink-3">Đăng nhập thử nhanh theo vai trò:</p>
          <div className="flex flex-wrap gap-2">
            <Button size="xs" variant="secondary" onClick={() => quickLogin("CUSTOMER")}>
              Khách hàng
            </Button>
            <Button size="xs" variant="secondary" onClick={() => quickLogin("STAFF")}>
              Nhân viên (Staff)
            </Button>
            <Button size="xs" variant="secondary" onClick={() => quickLogin("ADMIN")}>
              Chủ sân (Admin)
            </Button>
          </div>
        </div>
      </form>
    </AuthShell>
  );
}
