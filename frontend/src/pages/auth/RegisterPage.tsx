import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/ToastProvider";
import { useAuth } from "../../contexts/AuthContext";
import { authService } from "../../services/authService";
import { AuthShell } from "./AuthShell";

interface FormErrors {
  full_name?: string;
  phone?: string;
  email?: string;
  password?: string;
}

export function RegisterPage() {
  const { loginAsRole, updateProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: FormErrors = {};
    if (fullName.trim().length < 2) next.full_name = "Nhập họ và tên tối thiểu 2 ký tự.";
    if (!/^0\d{9,10}$/.test(phone.replace(/\s+/g, ""))) {
      next.phone = "Số điện thoại Việt Nam gồm 10–11 chữ số bắt đầu bằng 0.";
    }
    if (!email.trim() || !email.includes("@")) next.email = "Email không hợp lệ.";
    if (password.length < 8) next.password = "Mật khẩu tối thiểu 8 ký tự.";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await authService.register({
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password,
      });
      loginAsRole("CUSTOMER");
      updateProfile({ full_name: fullName.trim(), phone: phone.trim() });
      toast("Tạo tài khoản thành công", "Bạn có thể chọn sân ngay bây giờ.");
      navigate("/booking", { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Tạo tài khoản khách hàng"
      subtitle="Mất chưa đến 30 giây. Số điện thoại dùng để đối chiếu khi nhận sân."
      footer={
        <>
          Đã có tài khoản?{" "}
          <Link to="/login" className="font-semibold text-court-700 hover:underline">
            Đăng nhập
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="reg-name" className="block text-[13px] font-semibold text-ink-2">
            Họ và tên
          </label>
          <input
            id="reg-name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nguyễn Văn A"
            className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
              errors.full_name ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
            }`}
          />
          {errors.full_name && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#B0233F]">
              <Icon name="alert" size="sm" />
              {errors.full_name}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-phone" className="block text-[13px] font-semibold text-ink-2">
            Số điện thoại
          </label>
          <input
            id="reg-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0903 418 276"
            className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm tabular-nums focus:border-court-600 focus:outline-none ${
              errors.phone ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
            }`}
          />
          {errors.phone && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#B0233F]">
              <Icon name="alert" size="sm" />
              {errors.phone}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-email" className="block text-[13px] font-semibold text-ink-2">
            Email
          </label>
          <input
            id="reg-email"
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
          <label htmlFor="reg-pass" className="block text-[13px] font-semibold text-ink-2">
            Mật khẩu
          </label>
          <input
            id="reg-pass"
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

        <Button type="submit" variant="primary" size="lg" block disabled={submitting}>
          {submitting ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
        </Button>
      </form>
    </AuthShell>
  );
}
