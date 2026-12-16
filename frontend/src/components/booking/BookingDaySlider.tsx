import { useCallback, useEffect, useRef, useState } from "react";
import {
  countFreeSlots,
  isWeekend,
  pad2,
  WD_LONG,
  WD_SHORT,
} from "../../services/bookingService";
import { Icon } from "../icons/Icons";

interface BookingDaySliderProps {
  days: Date[];
  activeDay: number;
  selectedCount: number;
  now: Date;
  onSelectDay: (dayIndex: number) => void;
}

export function BookingDaySlider({
  days,
  activeDay,
  selectedCount,
  now,
  onSelectDay,
}: BookingDaySliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncNav = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 2);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    syncNav();
    window.addEventListener("resize", syncNav);
    return () => window.removeEventListener("resize", syncNav);
  }, [syncNav, days.length]);

  const slide = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(320, Math.round(el.clientWidth * 0.65));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className="mb-4 flex items-center gap-2">
      <button
        type="button"
        aria-label="Ngày trước"
        disabled={!canPrev}
        onClick={() => slide(-1)}
        className="hidden h-9 w-9 shrink-0 place-items-center rounded-full border border-line-2 bg-white text-ink transition-colors hover:border-court-600 hover:bg-court-50 hover:text-court-800 disabled:cursor-not-allowed disabled:opacity-30 md:grid cursor-pointer"
      >
        <Icon name="chevL" size="sm" />
      </button>

      <div
        ref={trackRef}
        onScroll={syncNav}
        className="no-scrollbar -mx-0.5 -mt-1.5 flex min-w-0 flex-1 snap-x snap-proximity gap-2 overflow-x-auto scroll-smooth px-0.5 pt-1.5 pb-0.5"
      >
        {days.map((date, idx) => {
          const isOn = activeDay === idx;
          const weekend = isWeekend(date);
          const free = countFreeSlots(idx, date, now);
          const pct = Math.round((free.total / 90) * 100);

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectDay(idx)}
              className={`relative min-w-[106px] flex-[0_0_106px] snap-start rounded-[10px] border px-3 py-2.5 text-left transition-all cursor-pointer md:min-w-[112px] md:flex-[0_0_calc((100%-56px)/8)] ${
                isOn
                  ? "border-court-700 bg-court-50 text-court-900 shadow-[inset_0_3px_0_#0E5A45,0_0_0_1px_#0E5A45]"
                  : "border-line bg-white text-ink hover:border-court-500 hover:bg-[#FAFDFB]"
              }`}
            >
              {isOn && selectedCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 grid h-[19px] min-w-[19px] place-items-center rounded-full border-2 border-paper bg-court-700 px-1 text-[10.5px] font-bold text-white">
                  {selectedCount}
                </span>
              )}

              <div
                className={`flex items-center justify-between text-[11px] font-bold tracking-[0.08em] uppercase ${
                  isOn
                    ? "text-court-700"
                    : weekend
                      ? "text-cork-700"
                      : "text-ink-3"
                }`}
              >
                <span>
                  {idx === 0 ? "Hôm nay" : idx === 1 ? "Ngày mai" : WD_LONG[date.getDay()]}
                </span>
                <span>{idx > 0 ? WD_SHORT[date.getDay()] : ""}</span>
              </div>

              <div className="font-display-num my-1.5 text-[28px] leading-none font-semibold">
                {pad2(date.getDate())}
                <small
                  className={`ml-0.5 text-[15px] font-medium ${
                    isOn ? "text-court-600" : "text-ink-4"
                  }`}
                >
                  /{pad2(date.getMonth() + 1)}
                </small>
              </div>

              <div
                className={`flex justify-between text-[11.5px] ${
                  isOn ? "font-medium text-court-800" : "text-ink-3"
                }`}
              >
                <span>{free.total} trống</span>
                <span>{free.peak} tối</span>
              </div>

              <div
                className={`mt-1.5 h-[3px] overflow-hidden rounded-full ${
                  isOn ? "bg-court-200" : "bg-paper-2"
                }`}
              >
                <div
                  className={`h-full ${isOn ? "bg-court-700" : "bg-court-500"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        aria-label="Ngày sau"
        disabled={!canNext}
        onClick={() => slide(1)}
        className="hidden h-9 w-9 shrink-0 place-items-center rounded-full border border-line-2 bg-white text-ink transition-colors hover:border-court-600 hover:bg-court-50 hover:text-court-800 disabled:cursor-not-allowed disabled:opacity-30 md:grid cursor-pointer"
      >
        <Icon name="chevR" size="sm" />
      </button>
    </div>
  );
}
