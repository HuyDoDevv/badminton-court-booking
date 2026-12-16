import {
  COURTS,
  formatDM,
  formatDMY,
  formatDuration,
  formatHM,
  formatMoney,
  isPeakHour,
  pad2,
  SYSTEM_SETTINGS,
  WD_LONG,
} from "../../services/bookingService";
import { Icon } from "../icons/Icons";
import { Button } from "../ui/Button";

export interface SelectedSlotItem {
  key: string;
  court_code: string;
  hour: number;
  price: number;
}

interface BookingSummaryTicketProps {
  date: Date;
  dayIndex: number;
  items: SelectedSlotItem[];
  totalAmount: number;
  isAuthenticated: boolean;
  now: Date;
  onRemove: (key: string) => void;
  onClearAll: () => void;
  onConfirm: () => void;
}

export function BookingSummaryTicket({
  date,
  dayIndex,
  items,
  totalAmount,
  isAuthenticated,
  now,
  onRemove,
  onClearAll,
  onConfirm,
}: BookingSummaryTicketProps) {
  const first = items[0];
  let leadNotice: { warn: boolean; text: string; highlight: string } | null = null;

  if (first) {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), first.hour);
    const mins = Math.max(0, Math.round((start.getTime() - now.getTime()) / 60_000));
    if (mins < SYSTEM_SETTINGS.cancellation_lead_minutes) {
      leadNotice = {
        warn: true,
        highlight: formatDuration(mins),
        text: "dưới mốc 2 giờ: sau khi xác nhận bạn sẽ không tự hủy được.",
      };
    } else {
      const deadline = new Date(
        start.getTime() - SYSTEM_SETTINGS.cancellation_lead_minutes * 60_000
      );
      leadNotice = {
        warn: false,
        highlight: `${formatHM(deadline)} ${dayIndex === 0 ? "hôm nay" : formatDM(date)}`,
        text: "hoàn 100%.",
      };
    }
  }

  return (
    <>
      <div className="hidden rounded-[14px] border border-line bg-white lg:sticky lg:top-[84px] lg:block">
        <div className="px-5 pt-4.5 pb-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-ink-3 uppercase">
              Đơn tạm tính
            </span>
            {items.length > 0 && (
              <Button variant="ghost" size="xs" onClick={onClearAll}>
                Bỏ chọn tất cả
              </Button>
            )}
          </div>
          <div className="font-display mt-1.5 text-[26px] leading-none font-semibold tracking-[0.01em] uppercase">
            {WD_LONG[date.getDay()]} · {formatDMY(date)}
          </div>
        </div>

        {items.length > 0 ? (
          <div className="max-h-[320px] space-y-0.5 overflow-y-auto px-5 pb-3.5">
            {items.map((item) => {
              const courtName =
                COURTS.find((c) => c.code === item.court_code)?.name ?? item.court_code;
              return (
                <div
                  key={item.key}
                  className="grid grid-cols-[42px_1fr_auto_24px] items-center gap-2.5 border-b border-dashed border-line py-2.5 last:border-b-0"
                >
                  <span className="font-display grid h-[42px] w-[42px] place-items-center rounded-[9px] bg-court-700 text-lg font-bold text-white">
                    {item.court_code}
                  </span>
                  <div className="min-w-0">
                    <div className="font-display-num text-[19px] leading-tight font-semibold">
                      {pad2(item.hour)}:00 – {pad2(item.hour + 1)}:00
                    </div>
                    <div className="text-[11.5px] text-ink-3">
                      {courtName}
                      {isPeakHour(item.hour) && (
                        <span className="text-cork-700"> · cao điểm</span>
                      )}
                    </div>
                  </div>
                  <span className="text-[13.5px] font-semibold tabular-nums">
                    {formatMoney(item.price)}
                  </span>
                  <button
                    type="button"
                    aria-label="Bỏ lượt"
                    onClick={() => onRemove(item.key)}
                    className="grid h-6 w-6 place-items-center rounded-md text-ink-4 hover:bg-[#FBE6EA] hover:text-[#B0233F] cursor-pointer"
                  >
                    <Icon name="x" size="sm" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3.5 px-5 pt-2 pb-5">
            <div className="grid grid-cols-6 gap-1">
              <i className="h-5 rounded border border-line bg-paper" />
              <i className="hatch-slate h-5 rounded border border-line" />
              <i className="h-5 rounded bg-court-700" />
              <i className="h-5 rounded bg-court-700" />
              <i className="h-5 rounded border border-line bg-paper" />
              <i className="hatch-slate h-5 rounded border border-line" />
            </div>
            <p className="text-xs leading-relaxed text-ink-3">
              Bấm vào ô có giá trên lưới để thêm lượt. Có thể chọn nhiều sân và nhiều
              giờ, miễn là <b className="text-ink">cùng một ngày</b>.
            </p>
          </div>
        )}

        <div className="ticket-cut" />

        <div className="flex items-end justify-between px-5 py-4">
          <div>
            <div className="text-xs text-ink-3">
              {items.length} lượt · {items.length} giờ chơi
            </div>
            <div className="text-xs text-ink-4">Giá chốt khi tạo đơn</div>
          </div>
          <div className="font-display-num text-[38px] leading-[0.9] font-semibold">
            {totalAmount.toLocaleString("vi-VN").replace(/,/g, ".")}
            <small className="ml-0.5 text-lg font-medium text-ink-3">đ</small>
          </div>
        </div>

        <div className="space-y-3 px-5 pb-5">
          {leadNotice && (
            <div
              className={`flex gap-2.5 rounded-[10px] border px-3 py-2.5 text-xs leading-relaxed ${
                leadNotice.warn
                  ? "border-[#EDCB85] bg-[#FBEFD5] text-[#5C3D06]"
                  : "border-line bg-paper text-ink-2"
              }`}
            >
              <Icon
                name={leadNotice.warn ? "alert" : "info"}
                size="sm"
                className="mt-0.5"
              />
              <div>
                {leadNotice.warn ? "Lượt sớm nhất bắt đầu sau " : "Hủy miễn phí đến "}
                <b className="font-semibold">{leadNotice.highlight}</b>,{" "}
                {leadNotice.text}
              </div>
            </div>
          )}

          <Button
            variant="primary"
            size="lg"
            block
            disabled={items.length === 0}
            onClick={onConfirm}
          >
            {isAuthenticated ? "Xác nhận đặt sân" : "Đăng nhập để đặt sân"}
            <Icon name="arrowR" size="sm" />
          </Button>

          <p className="text-center text-xs text-ink-3">
            Sau khi xác nhận, sân được giữ <b className="text-ink">15 phút</b> để bạn
            chuyển khoản.
          </p>
        </div>
      </div>

      {/* Mobile fixed bottom bar */}
      <div className="fixed right-0 bottom-0 left-0 z-50 flex items-center gap-3 border-t border-line bg-white px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(15,27,23,0.18)] lg:hidden">
        <div className="min-w-0 flex-1">
          <div className="text-xs text-ink-3">
            {items.length} lượt · {formatDM(date)}
          </div>
          <div className="font-display-num text-[26px] leading-none font-semibold">
            {formatMoney(totalAmount)}
          </div>
        </div>
        <Button
          variant="primary"
          disabled={items.length === 0}
          onClick={onConfirm}
        >
          {isAuthenticated ? "Đặt sân" : "Đăng nhập"}
          <Icon name="arrowR" size="sm" />
        </Button>
      </div>
    </>
  );
}
