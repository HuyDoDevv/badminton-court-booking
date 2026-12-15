import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { BrandLogo, Icon } from "../../components/icons/Icons";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[1.08fr_1fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-court-900 px-12 py-9 text-paper lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-12"
          style={{
            backgroundImage:
              "linear-gradient(to right, #F5F3EC 1px, transparent 1px), linear-gradient(to bottom, #F5F3EC 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />

        <Link to="/" className="relative z-10 inline-flex items-center gap-2.5">
          <BrandLogo size={30} dark />
          <div>
            <div className="font-display text-[22px] leading-none font-bold tracking-[0.04em] text-white">
              LÔNG VŨ
            </div>
            <div className="mt-0.5 text-[10.5px] font-semibold tracking-[0.06em] text-paper/55 uppercase">
              Badminton Hall · 5 sân
            </div>
          </div>
        </Link>

        <div className="relative z-10 max-w-[460px]">
          <span className="eyebrow text-paper/65">Đặt sân 24/7 · Thủ Đức</span>
          <h2 className="font-display mt-4 text-[clamp(46px,5vw,70px)] leading-[0.94] font-semibold tracking-[-0.01em] uppercase">
            Lịch trống rõ ràng.
            <br />
            <em className="not-italic text-cork-200">Giữ chỗ 15 phút.</em>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-paper/75">
            Một tài khoản duy nhất để đặt nhiều sân trong ngày, theo dõi xác minh
            chuyển khoản và nhận hoàn tiền minh bạch.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-5 border-t border-paper/15 pt-6">
          <div>
            <div className="font-display-num text-[32px] leading-none font-semibold">
              05:00–23:00
            </div>
            <div className="mt-1 text-xs text-paper/60">Mở cửa mỗi ngày</div>
          </div>
          <div>
            <div className="font-display-num text-[32px] leading-none font-semibold">
              5 sân
            </div>
            <div className="mt-1 text-xs text-paper/60">Thảm Enlio chuẩn</div>
          </div>
          <div>
            <div className="font-display-num text-[32px] leading-none font-semibold">
              100%
            </div>
            <div className="mt-1 text-xs text-paper/60">Hoàn tiền hủy ≥ 2h</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center bg-paper px-6 py-10">
        <div className="w-full max-w-[420px]">
          <Link
            to="/"
            className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-3 hover:text-ink"
          >
            <Icon name="arrowL" size="sm" />
            Về trang chủ
          </Link>
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.025em] text-ink">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-ink-3">{subtitle}</p>

          <div className="mt-5 rounded-[20px] border border-line bg-white p-6">
            {children}
          </div>

          <div className="mt-4 text-center text-xs text-ink-3">{footer}</div>
        </div>
      </div>
    </div>
  );
}
