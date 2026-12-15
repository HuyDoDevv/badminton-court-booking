import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { BrandLogo, Icon, type IconName } from "../components/icons/Icons";
import { getInitials, useAuth } from "../contexts/AuthContext";

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  badge?: { count: number; tone?: "hot" | "warm" | "neutral" };
}

const STAFF_NAV: NavItem[] = [
  { to: "/staff/dashboard", label: "Tổng quan ca", icon: "pulse" },
  { to: "/staff/bookings", label: "Đơn đặt sân", icon: "list" },
  {
    to: "/staff/payments",
    label: "Xác minh thanh toán",
    icon: "receipt",
    badge: { count: 5, tone: "hot" },
  },
  {
    to: "/staff/check-in",
    label: "Nhận sân",
    icon: "door",
    badge: { count: 8, tone: "neutral" },
  },
  {
    to: "/staff/refunds",
    label: "Hoàn tiền",
    icon: "refund",
    badge: { count: 3, tone: "warm" },
  },
  { to: "/staff/maintenances", label: "Bảo trì", icon: "wrench" },
];

const ADMIN_NAV: NavItem[] = [
  { to: "/admin/courts", label: "Sân & giờ mở cửa", icon: "court" },
  { to: "/admin/prices", label: "Bảng giá", icon: "tag" },
  { to: "/admin/incidents", label: "Sự cố", icon: "bolt" },
  { to: "/admin/users", label: "Người dùng", icon: "users" },
  { to: "/admin/reports", label: "Báo cáo", icon: "chart" },
  { to: "/admin/audit-logs", label: "Nhật ký thao tác", icon: "history" },
];

const PAGE_TITLES: Record<string, string> = {
  "/staff/dashboard": "Tổng quan ca",
  "/staff/bookings": "Đơn đặt sân",
  "/staff/bookings/new": "Đặt hộ khách",
  "/staff/payments": "Xác minh thanh toán",
  "/staff/check-in": "Nhận sân",
  "/staff/refunds": "Hoàn tiền",
  "/staff/maintenances": "Lịch bảo trì",
  "/admin/courts": "Sân & giờ mở cửa",
  "/admin/prices": "Bảng giá",
  "/admin/incidents": "Sự cố sân",
  "/admin/users": "Người dùng",
  "/admin/reports": "Báo cáo thống kê",
  "/admin/audit-logs": "Nhật ký thao tác",
};

function formatClock(d: Date) {
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const wd = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][
    d.getDay()
  ];
  const dd = String(d.getDate()).padStart(2, "0");
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  return { time: `${hh}:${mm}`, date: `${wd}, ${dd}/${mo}/${d.getFullYear()}` };
}

export function ConsoleLayout({ mode }: { mode: "STAFF" | "ADMIN" }) {
  const { user, logout, unreadCount } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [now, setNow] = useState(() => new Date());
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(id);
  }, []);

  const isAdmin = mode === "ADMIN" || user?.role === "ADMIN";
  const clock = formatClock(now);
  const currentTitle = PAGE_TITLES[location.pathname] ?? "Vận hành";

  const renderNavItem = (item: NavItem) => (
    <NavLink
      key={item.to}
      to={item.to}
      onClick={() => setMobileOpen(false)}
      className={({ isActive }) =>
        `relative flex h-9 items-center gap-2.5 rounded-[8px] px-2.5 text-[13.5px] font-medium transition-colors ${
          isActive
            ? "bg-navy-800 text-white"
            : "text-navy-300 hover:bg-white/5 hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute top-2 bottom-2 -left-3 w-[3px] rounded-r bg-[#7FD8AE]" />
          )}
          <Icon name={item.icon} />
          <span className="truncate">{item.label}</span>
          {item.badge && (
            <span
              className={`ml-auto grid h-[18px] min-w-[20px] place-items-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${
                item.badge.tone === "hot"
                  ? "bg-[#E0435E] text-white"
                  : item.badge.tone === "warm"
                    ? "bg-[#D88A1D] text-white"
                    : "bg-white/10 text-navy-300"
              }`}
            >
              {item.badge.count}
            </span>
          )}
        </>
      )}
    </NavLink>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-navy-300">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/6 px-5">
        <BrandLogo size={28} dark />
        <span className="font-display text-[20px] font-bold tracking-[0.04em] text-white">
          LÔNG VŨ
        </span>
        <span
          className={`ml-auto rounded px-1.5 py-0.5 text-[10px] font-bold tracking-[0.1em] uppercase ${
            isAdmin
              ? "bg-cork-200/15 text-cork-200"
              : "bg-[#7FD8AE]/15 text-[#8FE0BA]"
          }`}
        >
          {isAdmin ? "Admin" : "Staff"}
        </span>
      </div>

      <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-3 py-3.5">
        <div>
          <div className="px-2.5 pb-2 text-[10.5px] font-bold tracking-[0.14em] text-navy-400/80 uppercase">
            Vận hành
          </div>
          <div className="space-y-0.5">{STAFF_NAV.map(renderNavItem)}</div>
        </div>

        {isAdmin && (
          <div>
            <div className="px-2.5 pb-2 text-[10.5px] font-bold tracking-[0.14em] text-navy-400/80 uppercase">
              Quản trị
            </div>
            <div className="space-y-0.5">{ADMIN_NAV.map(renderNavItem)}</div>
          </div>
        )}

        <div>
          <div className="px-2.5 pb-2 text-[10.5px] font-bold tracking-[0.14em] text-navy-400/80 uppercase">
            Lối tắt
          </div>
          <div className="space-y-0.5">
            <Link
              to="/staff/bookings/new"
              onClick={() => setMobileOpen(false)}
              className="flex h-9 items-center gap-2.5 rounded-[8px] px-2.5 text-[13.5px] font-medium text-navy-300 hover:bg-white/5 hover:text-white"
            >
              <Icon name="plus" />
              <span>Đặt hộ khách</span>
            </Link>
            <Link
              to="/booking"
              onClick={() => setMobileOpen(false)}
              className="flex h-9 items-center gap-2.5 rounded-[8px] px-2.5 text-[13.5px] font-medium text-navy-300 hover:bg-white/5 hover:text-white"
            >
              <Icon name="external" />
              <span>Xem cổng khách</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/6 p-3">
        <div className="flex items-center gap-2.5 rounded-[10px] bg-white/4 p-2.5">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#20405F] text-[11px] font-bold text-[#CFE0F2]">
            {getInitials(user?.full_name ?? "NV")}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-semibold text-white">
              {user?.full_name ?? "Nhân viên"}
            </div>
            <div className="truncate text-[11px] text-navy-400">
              {isAdmin ? "Chủ sân · Admin" : "Ca chiều · 13:00–23:00"}
            </div>
          </div>
          <button
            type="button"
            aria-label="Đăng xuất"
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="text-navy-400 hover:text-white cursor-pointer"
          >
            <Icon name="logout" size="sm" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F3F1EA] lg:grid-cols-[252px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen border-r border-navy-950 lg:block">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-70 bg-[#08121f]/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="h-full w-[264px]"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-line bg-[#F3F1EA]/90 px-4 backdrop-blur-md md:px-7">
          <button
            type="button"
            aria-label="Mở menu"
            onClick={() => setMobileOpen(true)}
            className="grid h-9 w-9 place-items-center rounded-lg text-ink-2 hover:bg-ink/5 lg:hidden cursor-pointer"
          >
            <Icon name="menu" />
          </button>

          <div className="flex items-center gap-2 text-[13px] text-ink-3">
            <span>{isAdmin ? "Quản trị" : "Vận hành"}</span>
            <Icon name="chevR" size="sm" />
            <b className="font-semibold text-ink">{currentTitle}</b>
          </div>

          <div className="relative ml-auto hidden w-[300px] md:block">
            <Icon
              name="search"
              size="sm"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-4"
            />
            <input
              type="search"
              placeholder="Mã đơn, SĐT khách, mã giao dịch..."
              className="h-9 w-full rounded-[10px] border border-line-2 bg-white pr-3 pl-9 text-[13px] placeholder:text-ink-4 focus:border-court-600 focus:outline-none"
            />
          </div>

          <div className="hidden items-baseline gap-2 border-l border-line pl-4 sm:flex">
            <span className="font-display-num text-[22px] font-semibold">
              {clock.time}
            </span>
            <span className="text-xs text-ink-3">{clock.date}</span>
          </div>

          <Link
            to="/notifications"
            aria-label="Thông báo"
            className="relative grid h-[38px] w-[38px] place-items-center rounded-full text-ink-2 hover:bg-ink/5"
          >
            <Icon name="bell" />
            {unreadCount > 0 && (
              <span className="pointer-events-none absolute top-0.5 right-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full border-2 border-[#F3F1EA] bg-[#B0233F] px-1 text-[10px] leading-none font-bold text-white">
                {unreadCount}
              </span>
            )}
          </Link>
        </header>

        <main className="min-w-0 flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function StaffLayout() {
  return <ConsoleLayout mode="STAFF" />;
}

export function AdminLayout() {
  return <ConsoleLayout mode="ADMIN" />;
}
