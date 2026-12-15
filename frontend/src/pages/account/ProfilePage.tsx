import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/ToastProvider";
import { getInitials, useAuth } from "../../contexts/AuthContext";
import { authService } from "../../services/authService";

export function ProfilePage() {
  const { user, logout, updateProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [profileErr, setProfileErr] = useState<{ full_name?: string; phone?: string }>({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdErr, setPwdErr] = useState<{
    current?: string;
    next?: string;
    confirm?: string;
  }>({});
  const [savingPwd, setSavingPwd] = useState(false);

  if (!user) return null;

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const err: { full_name?: string; phone?: string } = {};
    if (fullName.trim().length < 2) err.full_name = "Nhập họ và tên tối thiểu 2 ký tự.";
    if (!/^0\d{9,10}$/.test(phone.replace(/\s+/g, ""))) {
      err.phone = "Số điện thoại Việt Nam không hợp lệ.";
    }
    setProfileErr(err);
    if (Object.keys(err).length > 0) return;

    setSavingProfile(true);
    try {
      await authService.updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
      });
      updateProfile({ full_name: fullName.trim(), phone: phone.trim() });
      toast(
        "Đã lưu thay đổi hồ sơ",
        "Thông tin mới sẽ áp dụng cho các đơn đặt sân tiếp theo."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    const err: { current?: string; next?: string; confirm?: string } = {};
    if (!currentPassword) err.current = "Nhập mật khẩu hiện tại.";
    if (newPassword.length < 8) err.next = "Mật khẩu mới tối thiểu 8 ký tự.";
    if (confirmPassword !== newPassword) err.confirm = "Nhập lại mật khẩu chưa khớp.";
    setPwdErr(err);
    if (Object.keys(err).length > 0) return;

    setSavingPwd(true);
    try {
      await authService.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast(
        "Đã cập nhật mật khẩu",
        "Các phiên đăng nhập trên thiết bị khác đã được thu hồi."
      );
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-7 sm:px-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Tài khoản</span>
          <h1 className="mt-2 text-[28px] font-bold tracking-[-0.025em]">
            Hồ sơ &amp; bảo mật
          </h1>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            logout();
            navigate("/login");
          }}
        >
          <Icon name="logout" size="sm" />
          Đăng xuất
        </Button>
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="rounded-[14px] border border-line bg-white p-6">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-court-100 text-lg font-bold text-court-900">
            {getInitials(user.full_name)}
          </span>
          <div className="mt-3.5 text-lg font-semibold text-ink">{user.full_name}</div>
          <div className="text-xs text-ink-3">{user.email}</div>
          <div className="mt-2.5">
            <span className="inline-flex h-[22px] items-center rounded bg-court-100 px-2 text-[11px] font-semibold text-court-800">
              {user.role === "ADMIN"
                ? "Chủ sân · Admin"
                : user.role === "STAFF"
                  ? "Nhân viên · Staff"
                  : "Khách hàng · từ 03/2026"}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4">
            <div>
              <div className="font-display-num text-[28px] leading-none font-semibold">
                14
              </div>
              <div className="mt-1 text-[11.5px] text-ink-3">Lượt đã chơi</div>
            </div>
            <div>
              <div className="font-display-num text-[28px] leading-none font-semibold">
                1
              </div>
              <div className="mt-1 text-[11.5px] text-ink-3">Đơn sắp tới</div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[14px] border border-line bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
              <h2 className="text-[15px] font-semibold">Thông tin cá nhân</h2>
              <span className="text-xs text-ink-3">Dùng để đối chiếu khi nhận sân</span>
            </div>
            <form onSubmit={handleSaveProfile} noValidate className="space-y-4 p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="pf-name" className="block text-[13px] font-semibold text-ink-2">
                    Họ và tên
                  </label>
                  <input
                    id="pf-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
                      profileErr.full_name ? "border-[#B0233F]" : "border-line-2"
                    }`}
                  />
                  {profileErr.full_name && (
                    <p className="text-xs font-medium text-[#B0233F]">
                      {profileErr.full_name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="pf-phone" className="block text-[13px] font-semibold text-ink-2">
                    Số điện thoại
                  </label>
                  <input
                    id="pf-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm tabular-nums focus:border-court-600 focus:outline-none ${
                      profileErr.phone ? "border-[#B0233F]" : "border-line-2"
                    }`}
                  />
                  {profileErr.phone && (
                    <p className="text-xs font-medium text-[#B0233F]">{profileErr.phone}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-[13px]">
                  <label className="font-semibold text-ink-2">Email đăng nhập</label>
                  <span className="text-xs text-ink-4">không đổi được</span>
                </div>
                <input
                  value={user.email}
                  disabled
                  className="h-[42px] w-full rounded-[10px] border border-line bg-paper px-3 text-sm text-ink-3"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="primary" disabled={savingProfile}>
                  {savingProfile ? "Đang lưu..." : "Lưu thông tin"}
                </Button>
              </div>
            </form>
          </div>

          <div className="rounded-[14px] border border-line bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
              <h2 className="text-[15px] font-semibold">Đổi mật khẩu</h2>
              <span className="text-xs text-ink-3">
                Đổi xong sẽ thu hồi các phiên đăng nhập cũ
              </span>
            </div>
            <form onSubmit={handleChangePassword} noValidate className="space-y-4 p-5">
              <div className="space-y-1.5">
                <label htmlFor="pf-cur" className="block text-[13px] font-semibold text-ink-2">
                  Mật khẩu hiện tại
                </label>
                <input
                  id="pf-cur"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
                    pwdErr.current ? "border-[#B0233F]" : "border-line-2"
                  }`}
                />
                {pwdErr.current && (
                  <p className="text-xs font-medium text-[#B0233F]">{pwdErr.current}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="pf-new" className="block text-[13px] font-semibold text-ink-2">
                    Mật khẩu mới
                  </label>
                  <input
                    id="pf-new"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 8 ký tự"
                    className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
                      pwdErr.next ? "border-[#B0233F]" : "border-line-2"
                    }`}
                  />
                  {pwdErr.next && (
                    <p className="text-xs font-medium text-[#B0233F]">{pwdErr.next}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="pf-cf" className="block text-[13px] font-semibold text-ink-2">
                    Nhập lại mật khẩu mới
                  </label>
                  <input
                    id="pf-cf"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Khớp mật khẩu mới"
                    className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
                      pwdErr.confirm ? "border-[#B0233F]" : "border-line-2"
                    }`}
                  />
                  {pwdErr.confirm && (
                    <p className="text-xs font-medium text-[#B0233F]">{pwdErr.confirm}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="secondary" disabled={savingPwd}>
                  {savingPwd ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
