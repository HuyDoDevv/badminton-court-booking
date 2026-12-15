import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { BrandLogo, Icon } from "../components/icons/Icons";
import { getInitials, useAuth } from "../contexts/AuthContext";

const NAV_ITEMS = [
  { to: "/", label: "Trang chủ", end: true },
  { to: "/booking", label: "Đặt sân", end: false },
  { to: "/my-bookings", label: "Đơn của tôi", end: false },
];

export function PublicLayout() {
  const { user, isAuthenticated, unreadCount } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/88 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-7 px-4 sm:px-7">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <BrandLogo size={30} />
            <div>
              <div className="font-display text-[22px] leading-none font-bold tracking-[0.04em]">
                LÔNG VŨ
              </div>
              <div className="mt-0.5 text-[10.5px] font-semibold tracking-[0.06em] text-ink-3 uppercase">
                Badminton Hall · 5 sân
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex h-9 items-center gap-2 rounded-[6px] px-3 text-sm font-semibold transition-colors ${
                    isActive
                      ? "text-ink"
                      : "text-ink-3 hover:bg-ink/4 hover:text-ink"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && (
                      <span className="h-[5px] w-[5px] rounded-full bg-court-600" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden h-7 items-center gap-1.5 rounded-[4px] border border-line-2 px-2 text-[11px] font-semibold text-ink-2 sm:inline-flex">
              <span className="h-2 w-2 rounded-full bg-court-500" />
              Mở cửa · 05:00–23:00
            </span>

            {isAuthenticated && user ? (
              <>
                {(user.role === "STAFF" || user.role === "ADMIN") && (
                  <Link
                    to={user.role === "ADMIN" ? "/admin/reports" : "/staff/dashboard"}
                    className="hidden h-8 items-center gap-1.5 rounded-[6px] bg-navy-900 px-3 text-xs font-semibold text-white hover:bg-navy-800 lg:inline-flex"
                  >
                    <Icon name="pulse" size="sm" />
                    Cổng {user.role === "ADMIN" ? "Quản trị" : "Nhân viên"}
                  </Link>
                )}

                <Link
                  to="/notifications"
                  aria-label="Thông báo"
                  className="relative grid h-[38px] w-[38px] place-items-center rounded-full text-ink-2 transition-colors hover:bg-ink/5"
                >
                  <Icon name="bell" />
                  {unreadCount > 0 && (
                    <span className="pointer-events-none absolute top-0.5 right-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full border-2 border-paper bg-[#B0233F] px-1 text-[10px] leading-none font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/profile"
                  className="flex h-10 items-center gap-2.5 rounded-full border border-line-2 bg-white pr-3 pl-1 transition-colors hover:border-ink-4"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-court-100 text-[11px] font-bold text-court-900">
                    {getInitials(user.full_name)}
                  </span>
                  <span className="hidden text-left md:block">
                    <span className="block text-[13px] leading-tight font-semibold text-ink">
                      {user.full_name}
                    </span>
                    <span className="block text-[11px] leading-tight text-ink-3">
                      {user.role === "ADMIN"
                        ? "Chủ sân"
                        : user.role === "STAFF"
                          ? "Nhân viên"
                          : "Khách hàng"}
                    </span>
                  </span>
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="inline-flex h-8 items-center rounded-[6px] px-3 text-[13px] font-semibold text-ink-2 hover:bg-ink/5"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-8 items-center rounded-[6px] bg-ink px-3 text-[13px] font-semibold text-white hover:bg-ink-2"
                >
                  Tạo tài khoản
                </Link>
              </div>
            )}

            <button
              type="button"
              aria-label="Mở menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="grid h-[38px] w-[38px] place-items-center rounded-full text-ink-2 hover:bg-ink/5 md:hidden cursor-pointer"
            >
              <Icon name={mobileMenuOpen ? "x" : "menu"} />
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-line bg-white px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-[8px] px-3 py-2 text-sm font-semibold ${
                      isActive ? "bg-court-50 text-court-800" : "text-ink-2"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/design-system"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-[8px] px-3 py-2 text-sm font-medium text-ink-3"
              >
                Design System
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-line">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-8 px-4 py-10 text-[13px] text-ink-3 sm:grid-cols-2 sm:px-7 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5 text-ink">
              <BrandLogo size={26} />
              <span className="font-display text-[19px] font-bold tracking-[0.04em]">
                LÔNG VŨ
              </span>
            </Link>
            <p className="max-w-[300px] leading-relaxed">
              Một cơ sở, năm sân thảm tiêu chuẩn. Đặt online 24/7, thanh toán chuyển
              khoản, nhân viên xác minh trong giờ hỗ trợ.
            </p>
          </div>
          <div>
            <h5 className="mb-2.5 text-[11px] font-bold tracking-[0.12em] text-ink uppercase">
              Cơ sở
            </h5>
            <ul className="space-y-1">
              <li>01 Võ Văn Ngân, Thủ Đức, TP.HCM</li>
              <li>Hotline 0283 896 1985</li>
              <li>Mở cửa 05:00–23:00 mỗi ngày</li>
            </ul>
          </div>
          <div>
            <h5 className="mb-2.5 text-[11px] font-bold tracking-[0.12em] text-ink uppercase">
              Chính sách
            </h5>
            <ul className="space-y-1">
              <li>Giữ chỗ 15 phút</li>
              <li>Hủy trước 2 giờ · hoàn 100%</li>
              <li>Hoàn tiền trong 24 giờ</li>
            </ul>
          </div>
          <div>
            <h5 className="mb-2.5 text-[11px] font-bold tracking-[0.12em] text-ink uppercase">
              Tài khoản
            </h5>
            <ul className="space-y-1">
              <li>
                <Link to="/my-bookings" className="hover:text-ink">
                  Đơn của tôi
                </Link>
              </li>
              <li>
                <Link to="/notifications" className="hover:text-ink">
                  Thông báo
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-ink">
                  Hồ sơ
                </Link>
              </li>
              <li>
                <Link to="/design-system" className="hover:text-ink">
                  Design System
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
