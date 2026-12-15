import { Link } from "react-router-dom";
import { BrandLogo, Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";

interface ErrorPageProps {
  code: 401 | 403 | 404 | 500;
}

const ERROR_COPY: Record<
  ErrorPageProps["code"],
  { title: string; desc: string; ctaTo: string; ctaLabel: string }
> = {
  401: {
    title: "Phiên đăng nhập đã hết hạn",
    desc: "Vui lòng đăng nhập lại để tiếp tục thao tác đặt sân hoặc theo dõi đơn của bạn.",
    ctaTo: "/login",
    ctaLabel: "Đăng nhập lại",
  },
  403: {
    title: "Bạn không có quyền truy cập trang này",
    desc: "Khu vực này chỉ dành cho tài khoản Nhân viên (Staff) hoặc Chủ sân (Admin).",
    ctaTo: "/booking",
    ctaLabel: "Quay lại đặt sân",
  },
  404: {
    title: "Không tìm thấy trang yêu cầu",
    desc: "Đường dẫn có thể đã thay đổi hoặc mã đơn không tồn tại trong hệ thống.",
    ctaTo: "/booking",
    ctaLabel: "Xem lịch trống",
  },
  500: {
    title: "Hệ thống đang gặp sự cố tạm thời",
    desc: "Yêu cầu của bạn chưa được xử lý. Vui lòng thử tải lại sau ít giây hoặc gọi quầy lễ tân.",
    ctaTo: "/",
    ctaLabel: "Về trang chủ",
  },
};

export function ErrorPage({ code }: ErrorPageProps) {
  const copy = ERROR_COPY[code];

  return (
    <div className="grid min-h-screen place-items-center bg-paper px-5 py-8">
      <div className="w-full max-w-[520px] rounded-[20px] border border-line bg-white p-8 sm:p-9">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <BrandLogo size={26} />
            <span className="font-display text-[18px] font-bold tracking-[0.04em]">
              LÔNG VŨ
            </span>
          </Link>
          <span className="rounded bg-paper-2 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-2">
            HTTP {code}
          </span>
        </div>

        <div className="font-display-num mt-7 text-[88px] leading-[0.88] font-bold tracking-[-0.02em] text-court-800">
          {code}
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-[-0.02em] text-ink">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-3">{copy.desc}</p>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link to={copy.ctaTo}>
            <Button variant="primary">
              {copy.ctaLabel}
              <Icon name="arrowR" size="sm" />
            </Button>
          </Link>
          <Link to="/">
            <Button variant="secondary">Về trang chủ</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
