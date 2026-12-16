import { useState } from "react";
import {
  formatMoney,
  type CustomerBookingRecord,
} from "../../services/bookingService";
import { Icon } from "../icons/Icons";

interface BookingSideTicketProps {
  booking: CustomerBookingRecord;
}

export function BookingSideTicket({ booking }: BookingSideTicketProps) {
  const [copied, setCopied] = useState(false);

  const totalHours = booking.items.reduce(
    (sum, item) =>
      sum + Math.max(1, parseInt(item.end_time, 10) - parseInt(item.start_time, 10)),
    0
  );

  const copyCode = () => {
    navigator.clipboard?.writeText(booking.code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="rounded-[14px] border border-line bg-white lg:sticky lg:top-[84px]">
      <div className="relative overflow-hidden rounded-t-[13px] bg-court-800 px-5 pt-4.5 pb-4 text-paper">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full border-[1.5px] border-white/8 shadow-[0_0_0_26px_rgba(255,255,255,0.03)]"
        />
        <div className="text-[10.5px] font-semibold tracking-[0.12em] text-paper/60 uppercase">
          Mã đơn · nội dung chuyển khoản
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="font-mono text-lg font-semibold tracking-[0.02em]">
            {booking.code}
          </span>
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex h-7 items-center gap-1.5 rounded-[6px] border border-white/20 bg-white/10 px-2.5 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
          >
            <Icon name={copied ? "check" : "copy"} size="sm" />
            {copied ? "Đã chép" : "Chép"}
          </button>
        </div>
      </div>

      <div className="space-y-2.5 px-5 py-3.5 text-[13px]">
        <div className="flex items-center justify-between">
          <span className="text-ink-3">Ngày chơi</span>
          <b className="font-semibold">
            {booking.weekday_label}, {booking.booking_date}
          </b>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink-3">Số lượt</span>
          <b className="font-semibold">
            {totalHours} giờ · {booking.items.length} sân
          </b>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink-3">Đặt lúc</span>
          <b className="font-semibold tabular-nums">{booking.created_at_label}</b>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink-3">Kênh</span>
          <b className="font-semibold">Website</b>
        </div>
      </div>

      <div className="ticket-cut" />

      <div className="space-y-2.5 px-5 py-3.5 text-[13px]">
        {booking.items.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between">
            <span>
              <b className="font-display-num text-[17px] font-semibold">
                {item.court_code}
              </b>{" "}
              <span className="text-ink-3 tabular-nums">
                {item.start_time}–{item.end_time}
              </span>
            </span>
            <span className="tabular-nums">{formatMoney(item.unit_price)}</span>
          </div>
        ))}
        <hr className="border-t border-dashed border-line-2" />
        <div className="flex items-center justify-between pt-0.5">
          <span className="font-semibold">Tổng cộng</span>
          <span className="font-display-num text-[26px] leading-none font-semibold">
            {formatMoney(booking.total_amount)}
          </span>
        </div>
      </div>
    </div>
  );
}
