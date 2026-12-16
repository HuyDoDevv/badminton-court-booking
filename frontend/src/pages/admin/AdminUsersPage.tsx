import { useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useToast } from "../../components/ui/ToastProvider";
import {
  INITIAL_ADMIN_USERS,
  type AdminUserRow,
} from "../../services/adminService";

export function AdminUsersPage() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [users, setUsers] = useState<AdminUserRow[]>(INITIAL_ADMIN_USERS);

  // Create staff modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("Staff@2026");
  const [errors, setErrors] = useState<{
    full_name?: string;
    phone?: string;
    email?: string;
    password?: string;
  }>({});

  const q = searchParams.get("q") ?? "";
  const roleFilter = searchParams.get("role") ?? "ALL";

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "ALL") next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (!needle) return true;
      return (
        u.full_name.toLowerCase().includes(needle) ||
        u.email.toLowerCase().includes(needle) ||
        u.phone.replace(/\s+/g, "").includes(needle.replace(/\s+/g, ""))
      );
    });
  }, [users, q, roleFilter]);

  const toggleLock = (u: AdminUserRow) => {
    const nextStatus = u.status === "ACTIVE" ? "LOCKED" : "ACTIVE";
    setUsers((prev) =>
      prev.map((row) => (row.id === u.id ? { ...row, status: nextStatus } : row))
    );
    toast(
      nextStatus === "LOCKED"
        ? `Đã khóa tài khoản ${u.full_name}`
        : `Đã mở khóa tài khoản ${u.full_name}`,
      nextStatus === "LOCKED"
        ? "Toàn bộ phiên đăng nhập (user_sessions) đã bị thu hồi và ghi audit_logs."
        : "Người dùng có thể đăng nhập lại bình thường.",
      nextStatus === "LOCKED" ? "warn" : "ok"
    );
  };

  const handleCreateStaff = (e: FormEvent) => {
    e.preventDefault();
    const err: {
      full_name?: string;
      phone?: string;
      email?: string;
      password?: string;
    } = {};
    if (fullName.trim().length < 2) err.full_name = "Nhập họ và tên nhân viên.";
    if (!/^0\d{9,10}$/.test(phone.replace(/\s+/g, ""))) {
      err.phone = "Nhập số điện thoại Việt Nam hợp lệ.";
    }
    if (!email.trim() || !email.includes("@")) err.email = "Email không hợp lệ.";
    if (password.length < 8) err.password = "Mật khẩu khởi tạo tối thiểu 8 ký tự.";

    setErrors(err);
    if (Object.keys(err).length > 0) return;

    const created: AdminUserRow = {
      id: Math.max(...users.map((u) => u.id)) + 1,
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      role: "STAFF",
      status: "ACTIVE",
      activity_note: "Vừa tạo",
    };
    setUsers((prev) => [created, ...prev]);
    setModalOpen(false);
    setFullName("");
    setPhone("");
    setEmail("");
    setPassword("Staff@2026");
    toast("Đã tạo tài khoản Staff mới", `${created.full_name} · ghi nhận vào audit_logs.`);
  };

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
            Quản lý người dùng &amp; phân quyền
          </h1>
          <p className="mt-1 text-sm text-ink-3">
            Tạo tài khoản Nhân viên (Staff), khóa hoặc mở khóa tài khoản · khóa tài
            khoản tự thu hồi toàn bộ phiên đăng nhập.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setErrors({});
            setModalOpen(true);
          }}
        >
          <Icon name="userPlus" size="sm" />
          Tạo tài khoản Staff
        </Button>
      </div>

      <div className="overflow-hidden rounded-[14px] border border-line bg-white">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-line bg-[#FCFBF8] px-4 py-3.5">
          <div className="relative min-w-[220px] flex-1 sm:max-w-[320px]">
            <Icon
              name="search"
              size="sm"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-4"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => updateParam("q", e.target.value)}
              placeholder="Tìm tên, email hoặc SĐT..."
              className="h-[34px] w-full rounded-[6px] border border-line-2 bg-white pr-3 pl-9 text-[13px] focus:border-court-600 focus:outline-none"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => updateParam("role", e.target.value)}
            className="h-[34px] rounded-[6px] border border-line-2 bg-white px-2.5 text-[13px] focus:border-court-600 focus:outline-none"
          >
            <option value="ALL">Tất cả vai trò</option>
            <option value="CUSTOMER">Khách hàng</option>
            <option value="STAFF">Nhân viên</option>
            <option value="ADMIN">Quản trị viên</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-[13px]">
            <thead>
              <tr className="bg-[#FCFBF8] text-left text-[11px] font-semibold tracking-[0.08em] text-ink-3 uppercase">
                <th className="border-b border-line px-4 py-2.5">Người dùng</th>
                <th className="border-b border-line px-4 py-2.5">Số điện thoại</th>
                <th className="border-b border-line px-4 py-2.5">Vai trò</th>
                <th className="border-b border-line px-4 py-2.5">Hoạt động</th>
                <th className="border-b border-line px-4 py-2.5">Trạng thái</th>
                <th className="border-b border-line px-4 py-2.5 text-right">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="transition-colors hover:bg-[#FBFAF6]">
                  <td className="border-b border-line px-4 py-3">
                    <div className="font-semibold text-ink">{u.full_name}</div>
                    <div className="text-xs text-ink-3">{u.email}</div>
                  </td>
                  <td className="border-b border-line px-4 py-3 tabular-nums whitespace-nowrap">
                    {u.phone}
                  </td>
                  <td className="border-b border-line px-4 py-3">
                    <span
                      className={`inline-flex h-[22px] items-center rounded px-2 text-[11px] font-semibold ${
                        u.role === "ADMIN"
                          ? "bg-cork-100 text-cork-700"
                          : u.role === "STAFF"
                            ? "bg-court-100 text-court-800"
                            : "bg-paper-2 text-ink-2"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="border-b border-line px-4 py-3 text-ink-3">
                    {u.activity_note}
                  </td>
                  <td className="border-b border-line px-4 py-3">
                    <StatusBadge
                      status={u.status === "ACTIVE" ? "COMPLETED" : "NO_SHOW"}
                      labelOverride={u.status === "ACTIVE" ? "Hoạt động" : "Đã khóa"}
                    />
                  </td>
                  <td className="border-b border-line px-4 py-3 text-right whitespace-nowrap">
                    {u.role === "ADMIN" ? (
                      <span className="text-xs text-ink-4">Tài khoản hiện tại</span>
                    ) : u.status === "ACTIVE" ? (
                      <Button
                        variant="danger"
                        size="xs"
                        onClick={() => toggleLock(u)}
                      >
                        <Icon name="lock" size="sm" />
                        Khóa
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => toggleLock(u)}
                      >
                        <Icon name="unlock" size="sm" />
                        Mở khóa
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Staff Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <div className="flex items-start gap-3.5 px-6 pt-5 pb-2">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-court-50 text-court-700">
            <Icon name="userPlus" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Tạo tài khoản nhân viên (Staff)</h3>
            <p className="mt-1 text-xs text-ink-3">
              Nhân viên có quyền vận hành đặt hộ, xác minh tiền, check-in, hoàn tiền và
              bảo trì.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateStaff} noValidate>
          <div className="space-y-3.5 px-6 py-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="st-name" className="block text-[13px] font-semibold text-ink-2">
                  Họ và tên
                </label>
                <input
                  id="st-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Trần Văn Bình"
                  className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
                    errors.full_name ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                  }`}
                />
                {errors.full_name && (
                  <p className="text-xs font-medium text-[#B0233F]">
                    {errors.full_name}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="st-phone" className="block text-[13px] font-semibold text-ink-2">
                  Số điện thoại
                </label>
                <input
                  id="st-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0909 123 456"
                  className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm tabular-nums focus:border-court-600 focus:outline-none ${
                    errors.phone ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                  }`}
                />
                {errors.phone && (
                  <p className="text-xs font-medium text-[#B0233F]">{errors.phone}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="st-email" className="block text-[13px] font-semibold text-ink-2">
                Email đăng nhập
              </label>
              <input
                id="st-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="binh.staff@badminton.local"
                className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
                  errors.email ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                }`}
              />
              {errors.email && (
                <p className="text-xs font-medium text-[#B0233F]">{errors.email}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="st-pass" className="block text-[13px] font-semibold text-ink-2">
                Mật khẩu khởi tạo
              </label>
              <input
                id="st-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
                  errors.password ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                }`}
              />
              {errors.password && (
                <p className="text-xs font-medium text-[#B0233F]">{errors.password}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 px-6 pt-3 pb-5">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Đóng
            </Button>
            <Button type="submit" variant="primary">
              Tạo nhân viên
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
