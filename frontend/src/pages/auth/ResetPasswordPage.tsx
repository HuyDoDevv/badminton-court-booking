import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/ToastProvider";
import { authService } from "../../services/authService";
import { AuthShell } from "./AuthShell";

export function ResetPasswordPage() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "demo-token";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: { password?: string; confirm?: string } = {};
    if (password.length < 8) next.password = "Mật khẩu mới tối thiểu 8 ký tự.";
    if (confirm !== password) next.confirm = "Mật khẩu nhập lại chưa khớp.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await authService.resetPassword(token, password);
      toast(
        "Đổi mật khẩu thành công",
        "Toàn bộ phiên đăng nhập cũ đã được thu hồi tự động."
      );
      navigate("/login", { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Tạo mật khẩu mới"
      subtitle="Liên kết xác thực hợp lệ. Đặt mật khẩu mới để đăng nhập lại."
      footer={
        <Link to="/login" className="font-semibold text-court-700 hover:underline">
          Quay lại đăng nhập
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="rp-new" className="block text-[13px] font-semibold text-ink-2">
            Mật khẩu mới
          </label>
          <input
            id="rp-new"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tối thiểu 8 ký tự"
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

        <div className="space-y-1.5">
          <label htmlFor="rp-confirm" className="block text-[13px] font-semibold text-ink-2">
            Nhập lại mật khẩu mới
          </label>
          <input
            id="rp-confirm"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Khớp mật khẩu mới"
            className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
              errors.confirm ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
            }`}
          />
          {errors.confirm && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#B0233F]">
              <Icon name="alert" size="sm" />
              {errors.confirm}
            </p>
          )}
        </div>

        <Button type="submit" variant="primary" size="lg" block disabled={submitting}>
          {submitting ? "Đang lưu..." : "Lưu mật khẩu mới"}
        </Button>
      </form>
    </AuthShell>
  );
}
