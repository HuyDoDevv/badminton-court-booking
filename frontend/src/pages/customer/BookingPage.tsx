import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BookingDaySlider } from "../../components/booking/BookingDaySlider";
import {
  BookingSummaryTicket,
  type SelectedSlotItem,
} from "../../components/booking/BookingSummaryTicket";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/ToastProvider";
import { useAuth } from "../../contexts/AuthContext";
import {
  COURTS,
  formatDMY,
  formatHM,
  formatMoney,
  getBookableDays,
  getSlotPrice,
  getSlotState,
  HOURS,
  isPeakHour,
  isWeekend,
  pad2,
  WD_LONG,
  type CourtInfo,
  type SlotCellStatus,
} from "../../services/bookingService";

const STATUS_SHORT_LABEL: Record<Exclude<SlotCellStatus, "AVAILABLE">, string> = {
  HELD: "Đang giữ",
  BOOKED: "Đã đặt",
  IN_USE: "Đang chơi",
  BLOCKED: "Bảo trì",
  PAST: "",
};

export function BookingPage() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const now = useMemo(() => new Date(), []);
  const days = useMemo(() => getBookableDays(now), [now]);

  const initialDay = (() => {
    const raw = Number(searchParams.get("d"));
    if (Number.isInteger(raw) && raw >= 0 && raw < days.length) return raw;
    return 0;
  })();

  const [dayIndex, setDayIndex] = useState<number>(initialDay);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(() => {
    const pick = searchParams.get("pick");
    return pick ? new Set([pick]) : new Set();
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [agreed, setAgreed] = useState(true);

  const activeDate = days[dayIndex] ?? days[0];

  const selectedItems = useMemo<SelectedSlotItem[]>(() => {
    return Array.from(selectedKeys)
      .map((key) => {
        const [court_code, hourStr] = key.split("-");
        const hour = Number(hourStr);
        return {
          key,
          court_code,
          hour,
          price: getSlotPrice(activeDate, hour),
        };
      })
      .sort((a, b) => a.hour - b.hour || a.court_code.localeCompare(b.court_code));
  }, [selectedKeys, activeDate]);

  const totalAmount = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.price, 0),
    [selectedItems]
  );

  const handleSelectDay = (nextIdx: number) => {
    if (nextIdx === dayIndex) return;
    if (selectedKeys.size > 0) {
      toast(
        `Đã bỏ ${selectedKeys.size} lượt của ngày trước`,
        "Mỗi đơn chỉ gồm các lượt trong cùng một ngày (BR51).",
        "warn"
      );
      setSelectedKeys(new Set());
    }
    setDayIndex(nextIdx);
    setSearchParams({}, { replace: true });
  };

  const toggleSlot = (key: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleConfirmClick = () => {
    if (!isAuthenticated) {
      navigate("/login?next=/booking");
      return;
    }
    setConfirmOpen(true);
  };

  const handleCreateHold = () => {
    setConfirmOpen(false);
    setSelectedKeys(new Set());
    toast(
      "Đã giữ chỗ 15 phút",
      "Đơn LV261215-7KQ2 · chuyển khoản để hoàn tất đặt sân."
    );
    navigate("/bookings/LV261215-7KQ2");
  };

  const nowFraction =
    dayIndex === 0
      ? (now.getHours() + now.getMinutes() / 60 - 5) / 18
      : -1;

  const renderCell = (court: CourtInfo, hour: number, compact = false) => {
    const key = `${court.code}-${hour}`;
    const state = getSlotState(dayIndex, activeDate, court, hour, now);
    const price = getSlotPrice(activeDate, hour);
    const peak = isPeakHour(hour);
    const timeLabel = `${court.code} · ${pad2(hour)}:00–${pad2(hour + 1)}:00`;
    const heightCls = compact ? "h-[52px]" : "h-[62px]";

    if (state.status === "AVAILABLE") {
      const isSelected = selectedKeys.has(key);
      return (
        <button
          key={key}
          type="button"
          aria-pressed={isSelected}
          aria-label={`${timeLabel}, ${formatMoney(price)}`}
          data-tip={`${timeLabel}\n${formatMoney(price)}`}
          onClick={() => toggleSlot(key)}
          className={`relative flex ${heightCls} flex-col items-center justify-center border-b border-l border-line p-0 transition-colors cursor-pointer ${
            isSelected
              ? "z-10 bg-court-700 text-white hover:bg-court-600"
              : "bg-white hover:z-10 hover:bg-court-50 hover:shadow-[inset_0_0_0_1.5px_#1F8A68]"
          }`}
        >
          {isSelected && (
            <span className="absolute top-1 right-1 grid h-3.5 w-3.5 place-items-center rounded-full bg-white text-court-700">
              <Icon name="check" className="h-2.5 w-2.5 stroke-[2.6]" />
            </span>
          )}
          <span
            className={`font-display-num text-[19px] leading-none font-semibold ${
              isSelected
                ? "mt-1.5 text-white"
                : peak
                  ? "text-cork-700"
                  : "text-ink"
            }`}
          >
            {price / 1000}
            <small
              className={`ml-0.5 text-xs font-medium ${
                isSelected ? "text-white/85" : "text-ink-4"
              }`}
            >
              k
            </small>
          </span>
        </button>
      );
    }

    const bgCls =
      state.status === "HELD"
        ? "bg-[#FBEFD5] text-[#94600B]"
        : state.status === "BOOKED"
          ? "hatch-slate text-[#4D5652]"
          : state.status === "IN_USE"
            ? "hatch-indigo text-[#4338A8]"
            : state.status === "BLOCKED"
              ? "hatch-rose text-[#B0233F]"
              : "bg-[#F7F6F2] text-ink-4";

    return (
      <div
        key={key}
        aria-disabled="true"
        data-tip={`${timeLabel}\n${state.reason ?? STATUS_SHORT_LABEL[state.status]}`}
        className={`flex ${heightCls} cursor-not-allowed flex-col items-center justify-center border-b border-l border-line text-[10px] font-semibold ${bgCls}`}
      >
        {state.status === "PAST" ? (
          <span className="font-display-num text-[15px] text-ink-4 line-through decoration-ink/20">
            {price / 1000}k
          </span>
        ) : (
          <span>{STATUS_SHORT_LABEL[state.status]}</span>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-7 pb-24 sm:px-7 lg:pb-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Đặt sân trực tuyến</span>
          <h1 className="mt-2 text-[28px] font-bold tracking-[-0.025em] sm:text-[30px]">
            Lịch trống 5 sân · 14 ngày tới
          </h1>
        </div>

        <div className="flex flex-wrap gap-3.5 text-xs text-ink-3">
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block h-3.5 w-[18px] rounded-[3px] border border-court-500 bg-white" />
            Còn trống (giá)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block h-3.5 w-[18px] rounded-[3px] bg-court-700" />
            Bạn đang chọn
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block h-3.5 w-[18px] rounded-[3px] border border-[#EDCB85] bg-[#FBEFD5]" />
            Người khác đang giữ
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="hatch-slate inline-block h-3.5 w-[18px] rounded-[3px] border border-line-2" />
            Đã đặt
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="hatch-rose inline-block h-3.5 w-[18px] rounded-[3px] border border-[#F0AEBB]" />
            Bảo trì
          </span>
        </div>
      </div>

      <BookingDaySlider
        days={days}
        activeDay={dayIndex}
        selectedCount={selectedKeys.size}
        now={now}
        onSelectDay={handleSelectDay}
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_348px]">
        <div className="overflow-hidden rounded-[14px] border border-line bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="text-[15px] font-semibold">
                {WD_LONG[activeDate.getDay()]}, {formatDMY(activeDate)}
              </span>
              {isWeekend(activeDate) && (
                <span className="inline-flex h-[22px] items-center rounded bg-cork-100 px-2 text-[11px] font-semibold text-cork-700">
                  Giá cuối tuần
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-ink-3">
              <Icon name="info" size="sm" />
              Giờ đã qua hoặc còn dưới 60 phút sẽ bị khóa · Rê chuột vào ô để xem lý do
            </div>
          </div>

          {/* Desktop 5x18 Matrix */}
          <div className="hidden overflow-x-auto md:block">
            <div className="relative grid min-w-[1140px] grid-cols-[112px_repeat(18,minmax(57px,1fr))]">
              <div className="sticky left-0 z-20 flex h-12 items-center border-b border-line bg-[#FCFBF8] px-3 text-[10.5px] font-bold tracking-[0.12em] text-ink-4 uppercase">
                Sân \ Giờ
              </div>
              {HOURS.map((hour) => {
                const peak = isPeakHour(hour);
                return (
                  <div
                    key={hour}
                    className={`relative flex h-12 flex-col justify-end border-b border-l border-line px-2 pb-1.5 ${
                      peak ? "border-t-[2.5px] border-t-cork-500 bg-cork-100" : "bg-[#FCFBF8]"
                    }`}
                  >
                    {hour === 17 && (
                      <span className="absolute top-[3px] left-1.5 text-[8px] font-bold tracking-[0.06em] whitespace-nowrap text-cork-700 uppercase">
                        Cao điểm
                      </span>
                    )}
                    <span className="font-display-num text-lg leading-none font-semibold">
                      {pad2(hour)}
                      <small
                        className={`text-xs font-medium ${
                          peak ? "text-cork-500" : "text-ink-4"
                        }`}
                      >
                        :00
                      </small>
                    </span>
                  </div>
                );
              })}

              {COURTS.map((court) => (
                <div key={court.code} className="contents">
                  <div className="sticky left-0 z-15 flex flex-col justify-center border-b border-line bg-white px-3 py-2 shadow-[1px_0_0_#E3DFD3]">
                    <span className="font-display text-[22px] leading-none font-bold">
                      {court.code}
                    </span>
                    <span className="mt-0.5 text-[10.5px] text-ink-3">
                      {court.note.split(" · ")[0]}
                    </span>
                  </div>
                  {HOURS.map((hour) => renderCell(court, hour, false))}
                </div>
              ))}

              {nowFraction > 0 && nowFraction < 1 && (
                <div
                  className="pointer-events-none absolute top-0 bottom-0 z-25 w-0.5 bg-[#B0233F]"
                  style={{
                    left: `calc(112px + (100% - 112px) * ${nowFraction.toFixed(4)})`,
                  }}
                >
                  <span className="absolute top-0.5 left-1/2 -translate-x-1/2 rounded bg-[#B0233F] px-1 py-px font-mono text-[9px] leading-tight font-semibold text-white">
                    {formatHM(now)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Mobile 18x5 vertical grid */}
          <div className="grid grid-cols-[54px_repeat(5,minmax(0,1fr))] md:hidden">
            <div className="flex h-10 items-center justify-center border-b border-line bg-[#FCFBF8] text-[10px] font-bold text-ink-4 uppercase">
              Giờ
            </div>
            {COURTS.map((c) => (
              <div
                key={c.code}
                className="font-display flex h-10 items-center justify-center border-b border-l border-line bg-[#FCFBF8] text-lg font-bold"
              >
                {c.code}
              </div>
            ))}
            {HOURS.map((hour) => (
              <div key={hour} className="contents">
                <div
                  className={`font-display-num flex items-center justify-center border-b border-line text-[15px] font-semibold ${
                    isPeakHour(hour) ? "bg-cork-100 text-cork-700" : "bg-[#FCFBF8] text-ink-2"
                  }`}
                >
                  {pad2(hour)}:00
                </div>
                {COURTS.map((court) => renderCell(court, hour, true))}
              </div>
            ))}
          </div>

          <div className="hidden flex-wrap items-center gap-4 border-t border-line bg-[#FCFBF8] px-4 py-3 text-xs text-ink-3 md:flex">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="clock" size="sm" />
              05:00–23:00 · 18 lượt × 60 phút
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="tag" size="sm" />
              Giá <b className="text-cork-700">màu đế cầu</b> = khung cao điểm
            </span>
            <span className="ml-auto">
              Cập nhật {formatHM(now)} · tự làm mới mỗi 30 giây
            </span>
          </div>
        </div>

        <BookingSummaryTicket
          date={activeDate}
          dayIndex={dayIndex}
          items={selectedItems}
          totalAmount={totalAmount}
          isAuthenticated={isAuthenticated}
          now={now}
          onRemove={toggleSlot}
          onClearAll={() => setSelectedKeys(new Set())}
          onConfirm={handleConfirmClick}
        />
      </div>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <div className="flex items-start gap-3.5 px-6 pt-5 pb-2">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-court-50 text-court-700">
            <Icon name="ticket" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              Xác nhận {selectedItems.length} lượt · {formatMoney(totalAmount)}
            </h3>
            <p className="mt-1 text-xs text-ink-3">
              {WD_LONG[activeDate.getDay()]}, {formatDMY(activeDate)}
            </p>
          </div>
        </div>

        <div className="space-y-3 px-6 py-3">
          <div className="flex flex-wrap gap-1.5 rounded-[10px] border border-line bg-paper p-3">
            {selectedItems.map((x) => (
              <span
                key={x.key}
                className="inline-flex h-[22px] items-center rounded bg-court-100 px-2 text-[11px] font-semibold text-court-800"
              >
                {x.court_code} · {pad2(x.hour)}:00
              </span>
            ))}
          </div>

          <div className="flex gap-2.5 rounded-[10px] border border-line bg-paper px-3.5 py-3 text-[13px] text-ink-2">
            <Icon name="timer" size="sm" className="mt-0.5" />
            <div>
              Bấm xác nhận để giữ chỗ <b className="text-ink">15 phút</b>. Hết giờ mà
              chưa gửi thông tin chuyển khoản, đơn tự hết hạn và sân được mở lại.
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-ink-2">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-court-700"
            />
            Tôi đã đọc chính sách hủy trước 2 giờ và không tự hủy lẻ từng lượt.
          </label>
        </div>

        <div className="flex justify-end gap-2 px-6 pt-3 pb-5">
          <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
            Xem lại
          </Button>
          <Button
            variant="primary"
            disabled={!agreed}
            onClick={handleCreateHold}
          >
            Giữ chỗ &amp; thanh toán
            <Icon name="arrowR" size="sm" />
          </Button>
        </div>
      </Modal>
    </div>
  );
}
