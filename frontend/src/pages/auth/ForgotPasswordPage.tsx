import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/ToastProvider";
import { authService } from "../../services/authService";
import { AuthShell } from "./AuthShell";

export function ForgotPasswordPage() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("customer@badminton.local");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Vui lòng nhập email đã đăng ký.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await authService.requestPasswordReset(email.trim());
      toast(
        "Đã gửi liên kết đặt lại mật khẩu",
        "Liên kết dùng 1 lần có hiệu lực 30 phút (kiểm tra Mailpit ở môi trường dev)."
      );
      navigate("/reset-password?token=demo-token");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Đặt lại mật khẩu"
      subtitle="Nhập email đã đăng ký, hệ thống gửi liên kết dùng một lần (hiệu lực 30 phút)."
      footer={
        <>
          Nhớ lại mật khẩu?{" "}
          <Link to="/login" className="font-semibold text-court-700 hover:underline">
            Quay lại đăng nhập
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="fp-email" className="block text-[13px] font-semibold text-ink-2">
            Email tài khoản
          </label>
          <input
            id="fp-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
              error ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
            }`}
          />
          {error && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#B0233F]">
              <Icon name="alert" size="sm" />
              {error}
            </p>
          )}
        </div>

        <Button type="submit" variant="primary" size="lg" block disabled={submitting}>
          {submitting ? "Đang gửi..." : "Gửi liên kết đặt lại"}
        </Button>
      </form>
    </AuthShell>
  );
}
