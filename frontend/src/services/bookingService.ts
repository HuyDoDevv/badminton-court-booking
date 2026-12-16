export interface CourtInfo {
  id: number;
  code: string;
  name: string;
  note: string;
  status: "ACTIVE" | "INACTIVE";
}

export type SlotCellStatus =
  | "AVAILABLE"
  | "HELD"
  | "BOOKED"
  | "IN_USE"
  | "BLOCKED"
  | "PAST";

export interface SlotCellState {
  status: SlotCellStatus;
  reason?: string;
}

export interface NextFreeSlot {
  day_index: number;
  hour: number;
  court: CourtInfo;
  price: number;
}

export const SYSTEM_SETTINGS = {
  open_hour: 5,
  close_hour: 23,
  slot_duration_minutes: 60,
  hold_duration_minutes: 15,
  verification_target_minutes: 30,
  minimum_booking_lead_minutes: 60,
  maximum_advance_days: 14,
  cancellation_lead_minutes: 120,
  refund_deadline_hours: 24,
  additional_payment_minutes: 30,
  bank: {
    bank_name: "Vietcombank",
    account_number: "0123456789",
    account_holder: "SAN CAU LONG DEMO",
  },
} as const;

export const HOURS: number[] = Array.from({ length: 18 }, (_, i) => 5 + i);

export const COURTS: CourtInfo[] = [
  { id: 1, code: "S1", name: "Sân 1", note: "Gần cửa vào · thảm Enlio", status: "ACTIVE" },
  { id: 2, code: "S2", name: "Sân 2", note: "Trung tâm · đèn LED chống chói", status: "ACTIVE" },
  { id: 3, code: "S3", name: "Sân 3", note: "Trung tâm · khán đài nhỏ", status: "ACTIVE" },
  { id: 4, code: "S4", name: "Sân 4", note: "Cạnh quạt hút gió", status: "ACTIVE" },
  { id: 5, code: "S5", name: "Sân 5", note: "Góc yên tĩnh · hợp tập luyện", status: "ACTIVE" },
];

export const WD_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const;
export const WD_LONG = [
  "Chủ nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
] as const;

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatMoney(amount: number): string {
  return (
    (amount < 0 ? "−" : "") +
    Math.abs(amount).toLocaleString("vi-VN").replace(/,/g, ".") +
    "đ"
  );
}

export function formatK(amount: number): string {
  return `${amount / 1000}k`;
}

export function formatHM(d: Date): string {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function formatDM(d: Date): string {
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`;
}

export function formatDMY(d: Date): string {
  return `${formatDM(d)}/${d.getFullYear()}`;
}

export function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h ? `${h} giờ ` : ""}${m ? `${m} phút` : h ? "" : "0 phút"}`.trim();
}

export function isWeekend(d: Date): boolean {
  return d.getDay() === 0 || d.getDay() === 6;
}

export function isPeakHour(hour: number): boolean {
  return hour >= 17;
}

export function getSlotPrice(date: Date, hour: number): number {
  if (isWeekend(date)) return hour >= 17 ? 120000 : 100000;
  return hour >= 17 ? 100000 : 70000;
}

export function getBookableDays(
  now = new Date(),
  maxDays: number = SYSTEM_SETTINGS.maximum_advance_days
): Date[] {
  const out: Date[] = [];
  for (let i = 0; i <= maxDays; i++) {
    out.push(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i));
  }
  return out;
}

function deterministicHash(a: number, b: number, c: number): number {
  let x = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791);
  x = (x ^ (x >>> 13)) * 1274126177;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967295;
}

export function getSlotState(
  dayIndex: number,
  date: Date,
  court: CourtInfo,
  hour: number,
  now = new Date()
): SlotCellState {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour);

  if (court.code === "S4" && dayIndex === 1 && hour >= 6 && hour < 9) {
    return { status: "BLOCKED", reason: "Bảo trì: thay lưới & vệ sinh thảm" };
  }
  if (court.code === "S5" && dayIndex === 3 && hour >= 19 && hour < 21) {
    return { status: "BLOCKED", reason: "Bảo trì đèn chiếu sáng" };
  }

  const diffMs = start.getTime() - now.getTime();
  if (diffMs < SYSTEM_SETTINGS.minimum_booking_lead_minutes * 60_000) {
    if (
      dayIndex === 0 &&
      start <= now &&
      now.getTime() - start.getTime() < 3_600_000 &&
      deterministicHash(court.id, hour, 7) > 0.35
    ) {
      return { status: "IN_USE", reason: "Đang có người chơi" };
    }
    return {
      status: "PAST",
      reason: start <= now ? "Đã qua giờ" : "Cần đặt trước tối thiểu 60 phút",
    };
  }

  let busyProb =
    hour >= 17 && hour <= 21
      ? 0.62
      : hour <= 6
        ? 0.38
        : hour >= 11 && hour <= 13
          ? 0.12
          : 0.22;
  if (isWeekend(date)) busyProb += 0.18;
  busyProb -= dayIndex * 0.035;

  const r = deterministicHash(dayIndex + 11, court.id, hour);
  if (r < busyProb) return { status: "BOOKED", reason: "Đã đặt" };
  if (r < busyProb + 0.05) {
    return { status: "HELD", reason: "Có khách đang giữ chỗ (tối đa 15 phút)" };
  }
  return { status: "AVAILABLE" };
}

export function countFreeSlots(
  dayIndex: number,
  date: Date,
  now = new Date()
): { total: number; peak: number } {
  let total = 0;
  let peak = 0;
  for (const court of COURTS) {
    for (const hour of HOURS) {
      if (getSlotState(dayIndex, date, court, hour, now).status === "AVAILABLE") {
        total++;
        if (hour >= 17) peak++;
      }
    }
  }
  return { total, peak };
}

export function getNextFreeSlots(limit = 4, now = new Date()): NextFreeSlot[] {
  const days = getBookableDays(now, 2);
  const out: NextFreeSlot[] = [];

  for (let di = 0; di < days.length && out.length < limit; di++) {
    for (const hour of HOURS) {
      if (out.length >= limit) break;
      for (const court of COURTS) {
        if (out.length >= limit) break;
        const alreadyHour = out.some((x) => x.day_index === di && x.hour === hour);
        if (
          !alreadyHour &&
          getSlotState(di, days[di], court, hour, now).status === "AVAILABLE"
        ) {
          out.push({
            day_index: di,
            hour,
            court,
            price: getSlotPrice(days[di], hour),
          });
        }
      }
    }
  }
  return out;
}
