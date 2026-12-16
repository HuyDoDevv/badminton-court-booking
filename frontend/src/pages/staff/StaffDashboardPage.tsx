import { Link } from "react-router-dom";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { COURTS, formatMoney, pad2 } from "../../services/bookingService";
import {
  DASHBOARD_TIMELINE_CELLS,
  DASHBOARD_TIMELINE_HOURS,
  INITIAL_VERIFY_QUEUE,
  type TimelineTone,
} from "../../services/staffService";

const TONE_CLASS: Record<TimelineTone, string> = {
  free: "bg-paper border-line text-ink-4",
  inuse: "bg-[#E7E5FA] border-[#BDB7F0] text-[#4338A8]",
  conf: "bg-[#E1EAFB] border-[#A9C1EF] text-[#1F4FA8]",
  pend: "bg-[#FCE6D6] border-[#F2B88F] text-[#A4460F]",
  held: "bg-[#FBEFD5] border-[#EDCB85] text-[#94600B]",
  done: "bg-[#DDF1E6] border-[#9FD3B7] text-[#0E6B47]",
};

export function StaffDashboardPage() {
  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
            Tổng quan ca chiều
          </h1>
          <p className="mt-1 text-sm text-ink-3">
            Hôm nay · Giờ hỗ trợ xác minh 05:00–23:00 (BR49)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/staff/check-in">
            <Button variant="secondary" size="sm">
              <Icon name="door" size="sm" />
              Bảng nhận sân
            </Button>
          </Link>
          <Link to="/staff/bookings/new">
            <Button variant="primary" size="sm">
              <Icon name="plus" size="sm" />
              Đặt hộ khách vãng lai
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 KPI cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          to="/staff/payments"
          className="relative overflow-hidden rounded-[14px] border border-[#F0AEBB] bg-gradient-to-b from-[#FFF7F8] to-white p-4 transition-colors hover:border-[#B0233F]"
        >
          <span className="absolute top-0 right-0 left-0 h-[3px] bg-[#B0233F]" />
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-3">
            <Icon name="receipt" size="sm" />
            Đơn chờ xác minh
          </div>
          <div className="font-display-num mt-1.5 text-[40px] leading-none font-semibold text-[#B0233F]">
            {INITIAL_VERIFY_QUEUE.length}
            <small className="ml-1 text-base font-medium text-ink-3">đơn</small>
          </div>
          <div className="mt-1.5 text-xs text-ink-3">
            <b className="text-[#B0233F]">1 đơn quá 30p</b> &amp; sắp đến giờ sân (15:00)
          </div>
        </Link>

        <Link
          to="/staff/check-in"
          className="rounded-[14px] border border-line bg-white p-4 transition-colors hover:border-ink-4"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-3">
            <Icon name="door" size="sm" />
            Sắp nhận sân (60p tới)
          </div>
          <div className="font-display-num mt-1.5 text-[40px] leading-none font-semibold text-ink">
            3<small className="ml-1 text-base font-medium text-ink-3">lượt</small>
          </div>
          <div className="mt-1.5 text-xs text-ink-3">
            2 lượt đang chơi trên S1, S2
          </div>
        </Link>

        <Link
          to="/staff/refunds"
          className="relative overflow-hidden rounded-[14px] border border-[#EDCB85] bg-white p-4 transition-colors hover:border-[#94600B]"
        >
          <span className="absolute top-0 right-0 left-0 h-[3px] bg-[#94600B]" />
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-3">
            <Icon name="refund" size="sm" />
            Hoàn tiền chờ xử lý
          </div>
          <div className="font-display-num mt-1.5 text-[40px] leading-none font-semibold text-[#94600B]">
            3<small className="ml-1 text-base font-medium text-ink-3">yêu cầu</small>
          </div>
          <div className="mt-1.5 text-xs text-ink-3">
            <b className="text-[#94600B]">1 đơn còn 3g 12p</b> · 1 đơn thiếu STK
          </div>
        </Link>

        <Link
          to="/staff/bookings"
          className="rounded-[14px] border border-line bg-white p-4 transition-colors hover:border-ink-4"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-3">
            <Icon name="court" size="sm" />
            Lượt đã đặt hôm nay
          </div>
          <div className="font-display-num mt-1.5 text-[40px] leading-none font-semibold text-ink">
            58<small className="ml-1 text-base font-medium text-ink-3">/ 90</small>
          </div>
          <div className="mt-1.5 text-xs text-ink-3">
            Tỷ lệ lấp đầy <b className="text-ink">64,4%</b> · khung tối đạt 90%
          </div>
        </Link>
      </div>

      {/* Main split */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* 5-court afternoon/evening timeline */}
        <div className="min-w-0 overflow-hidden rounded-[14px] border border-line bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
            <div className="flex items-center gap-2 text-[15px] font-semibold">
              <Icon name="grid" size="sm" />
              Lịch 5 sân từ 13:00 – 23:00 hôm nay
            </div>
            <Link
              to="/staff/check-in"
              className="text-xs font-semibold text-court-700 hover:underline"
            >
              Mở bảng Check-in →
            </Link>
          </div>

          <div className="overflow-x-auto px-4 pt-3.5 pb-4">
            <div className="grid min-w-[620px] grid-cols-[54px_repeat(10,minmax(54px,1fr))] items-center gap-1">
              <div />
              {DASHBOARD_TIMELINE_HOURS.map((h) => (
                <div
                  key={h}
                  className="font-display-num pb-1.5 text-center text-sm font-semibold text-ink-3"
                >
                  {pad2(h)}:00
                </div>
              ))}

              {COURTS.map((court) => (
                <div key={court.code} className="contents">
                  <div className="font-display text-xl font-bold text-ink">
                    {court.code}
                  </div>
                  {DASHBOARD_TIMELINE_HOURS.map((h) => {
                    const hit = DASHBOARD_TIMELINE_CELLS[`${court.code}-${h}`];
                    return hit ? (
                      <Link
                        key={`${court.code}-${h}`}
                        to="/staff/check-in"
                        className={`flex h-[34px] items-center justify-center rounded-[6px] border text-[10.5px] font-semibold transition-opacity hover:opacity-85 ${TONE_CLASS[hit.tone]}`}
                      >
                        {hit.label}
                      </Link>
                    ) : (
                      <div
                        key={`${court.code}-${h}`}
                        className={`flex h-[34px] items-center justify-center rounded-[6px] border text-[10.5px] ${TONE_CLASS.free}`}
                      >
                        ·
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3.5 border-t border-line bg-[#FCFBF8] px-5 py-3 text-xs text-ink-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#4338A8]" />
              Đang chơi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#1F4FA8]" />
              Đã xác nhận
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#A4460F]" />
              Chờ xác minh
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#94600B]" />
              Giữ chỗ 15p
            </span>
          </div>
        </div>

        {/* Urgent verify queue */}
        <div className="min-w-0 overflow-hidden rounded-[14px] border border-line bg-white">
          <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-3.5">
            <div className="flex items-center gap-2 text-[15px] font-semibold">
              <Icon name="alert" size="sm" />
              Cần xử lý ngay
            </div>
            <Link
              to="/staff/payments"
              className="text-xs font-semibold text-court-700 hover:underline"
            >
              Hàng đợi ({INITIAL_VERIFY_QUEUE.length}) →
            </Link>
          </div>

          <div className="divide-y divide-line">
            {INITIAL_VERIFY_QUEUE.slice(0, 4).map((q) => (
              <Link
                key={q.code}
                to={`/staff/payments?code=${q.code}`}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#FBFAF6]"
              >
                <span
                  className={`h-9 w-1 shrink-0 rounded-full ${
                    q.urgency_flag === "start"
                      ? "bg-[#B0233F]"
                      : q.urgency_flag === "sla"
                        ? "bg-[#A4460F]"
                        : "bg-line-2"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-ink">
                      {q.code}
                    </span>
                    {q.urgency_flag === "start" && (
                      <span className="rounded bg-[#FBE6EA] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#B0233F]">
                        Quá 30p · sắp đến giờ
                      </span>
                    )}
                    {q.urgency_flag === "sla" && (
                      <span className="rounded bg-[#FBEFD5] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#94600B]">
                        Chờ {q.waited_minutes}p
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-ink-3">
                    {q.customer_name} · {q.courts_label} · giờ sân {q.earliest_start}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-sm font-semibold tabular-nums">
                    {formatMoney(q.expected_amount)}
                  </div>
                  <div className="text-xs text-ink-3">chờ {q.waited_minutes}p</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
