import type { BookingStatus, RefundStatus } from "../types/domain";

export interface PaymentVerifyQueueItem {
  code: string;
  customer_name: string;
  contact_phone: string;
  booking_source: "ONLINE" | "STAFF";
  submitted_at: string;
  waited_minutes: number;
  earliest_start: string;
  courts_label: string;
  expected_amount: number;
  bank_reference: string;
  urgency_flag?: "start" | "sla";
  note?: string;
}

export interface StaffBookingRow {
  code: string;
  customer_name: string;
  contact_phone: string;
  booking_source: "ONLINE" | "STAFF";
  booking_date: string;
  slots_label: string;
  total_amount: number;
  status: BookingStatus;
}

export interface CheckInDetailRow {
  id: number;
  start_time: string;
  end_time: string;
  court_code: string;
  customer_name: string;
  contact_phone: string;
  booking_code: string;
  status:
    | "IN_USE"
    | "CONFIRMED"
    | "PENDING_VERIFICATION"
    | "NO_SHOW_DUE"
    | "COMPLETED"
    | "RESERVED"
    | "NO_SHOW";
  check_in_at?: string;
  check_out_at?: string;
  is_walkin?: boolean;
}

export interface RefundRequestRow {
  id: string;
  booking_code: string;
  customer_name: string;
  contact_phone: string;
  amount: number;
  reason: string;
  hours_left: number;
  status: RefundStatus;
  recipient_bank?: string;
  claimed_by?: string;
  completed_at?: string;
  is_walkin?: boolean;
}

export interface MaintenanceRow {
  id: string;
  court_code: string;
  date_label: string;
  time_range: string;
  reason: string;
  created_by: string;
}

export type TimelineTone = "free" | "inuse" | "conf" | "pend" | "held" | "done";

export const DASHBOARD_TIMELINE_HOURS = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22];

export const DASHBOARD_TIMELINE_CELLS: Record<string, { tone: TimelineTone; label: string }> = {
  "S1-14": { tone: "inuse", label: "Đang chơi" },
  "S1-15": { tone: "pend", label: "Chờ XM" },
  "S1-18": { tone: "conf", label: "Đã XN" },
  "S1-19": { tone: "conf", label: "Đã XN" },
  "S1-20": { tone: "conf", label: "Đã XN" },
  "S2-14": { tone: "inuse", label: "Đang chơi" },
  "S2-15": { tone: "inuse", label: "Đang chơi" },
  "S2-18": { tone: "held", label: "Giữ 15p" },
  "S2-19": { tone: "held", label: "Giữ 15p" },
  "S2-20": { tone: "conf", label: "Đã XN" },
  "S3-13": { tone: "done", label: "Xong" },
  "S3-15": { tone: "conf", label: "Vãng lai" },
  "S3-17": { tone: "pend", label: "Chờ XM" },
  "S3-18": { tone: "pend", label: "Chờ XM" },
  "S3-19": { tone: "conf", label: "Đã XN" },
  "S3-20": { tone: "conf", label: "Đã XN" },
  "S4-16": { tone: "conf", label: "Đã XN" },
  "S4-19": { tone: "pend", label: "Chờ XM" },
  "S4-20": { tone: "conf", label: "Đã XN" },
  "S4-21": { tone: "conf", label: "Đã XN" },
  "S5-13": { tone: "pend", label: "No-show?" },
  "S5-17": { tone: "conf", label: "Đã XN" },
  "S5-18": { tone: "conf", label: "Đã XN" },
  "S5-20": { tone: "conf", label: "Đã XN" },
};

export const INITIAL_VERIFY_QUEUE: PaymentVerifyQueueItem[] = [
  {
    code: "LV261215-H3RC",
    customer_name: "Phạm Gia Huy",
    contact_phone: "0912 336 105",
    booking_source: "ONLINE",
    submitted_at: "13:41",
    waited_minutes: 39,
    earliest_start: "15:00",
    courts_label: "S1, S2",
    expected_amount: 140000,
    bank_reference: "FT26349817342",
    urgency_flag: "start",
  },
  {
    code: "LV261215-9WEA",
    customer_name: "Đỗ Khánh Linh",
    contact_phone: "0987 552 019",
    booking_source: "ONLINE",
    submitted_at: "13:52",
    waited_minutes: 28,
    earliest_start: "17:00",
    courts_label: "S3",
    expected_amount: 200000,
    bank_reference: "3492 0715 2210",
    urgency_flag: "sla",
  },
  {
    code: "LV261215-TT6P",
    customer_name: "Võ Thành Nam",
    contact_phone: "0938 901 447",
    booking_source: "ONLINE",
    submitted_at: "14:06",
    waited_minutes: 14,
    earliest_start: "19:00",
    courts_label: "S4",
    expected_amount: 100000,
    bank_reference: "MBVCB.8812093",
  },
  {
    code: "LV261216-2DXF",
    customer_name: "Hoàng Bảo Trâm",
    contact_phone: "0367 120 884",
    booking_source: "ONLINE",
    submitted_at: "14:15",
    waited_minutes: 5,
    earliest_start: "16/12 06:00",
    courts_label: "S5",
    expected_amount: 70000,
    bank_reference: "FT26349903318",
  },
  {
    code: "LV261214-QP8A",
    customer_name: "Trần Minh Anh",
    contact_phone: "0903 418 276",
    booking_source: "ONLINE",
    submitted_at: "14/12 22:51",
    waited_minutes: 0,
    earliest_start: "17/12 20:00",
    courts_label: "S5",
    expected_amount: 100000,
    bank_reference: "FT26348771120",
    note: "Gửi ngoài giờ hỗ trợ → hạn 05:20",
  },
];

export const INITIAL_STAFF_BOOKINGS: StaffBookingRow[] = [
  { code: "LV261215-H3RC", customer_name: "Phạm Gia Huy", contact_phone: "0912 336 105", booking_source: "ONLINE", booking_date: "15/12", slots_label: "S1, S2 · 15:00–16:00", total_amount: 140000, status: "PENDING_VERIFICATION" },
  { code: "LV261215-WK01", customer_name: "Chú Sáu (Vãng lai)", contact_phone: "0918 345 012", booking_source: "STAFF", booking_date: "15/12", slots_label: "S3 · 15:00–16:00", total_amount: 70000, status: "CONFIRMED" },
  { code: "LV261215-7KQ2", customer_name: "Trần Minh Anh", contact_phone: "0903 418 276", booking_source: "ONLINE", booking_date: "15/12", slots_label: "S2 · 18:00–20:00", total_amount: 200000, status: "PENDING_PAYMENT" },
  { code: "LV261214-M2PB", customer_name: "Ngô Đức Mạnh", contact_phone: "0981 004 552", booking_source: "ONLINE", booking_date: "15/12", slots_label: "S1 · 14:00–15:00", total_amount: 70000, status: "IN_USE" },
  { code: "LV261213-F7GA", customer_name: "CLB Tân Phú (Huy)", contact_phone: "0909 220 117", booking_source: "ONLINE", booking_date: "15/12", slots_label: "S3 · 13:00–14:00", total_amount: 70000, status: "COMPLETED" },
  { code: "LV261213-ND4C", customer_name: "Mai Xuân Trường", contact_phone: "0907 113 456", booking_source: "ONLINE", booking_date: "15/12", slots_label: "S4 · 19:00–21:00", total_amount: 200000, status: "CANCELLED" },
];

export const INITIAL_CHECKIN_DETAILS: CheckInDetailRow[] = [
  { id: 1, start_time: "13:00", end_time: "14:00", court_code: "S3", customer_name: "CLB Tân Phú (Huy)", contact_phone: "0909 220 117", booking_code: "LV261213-F7GA", status: "COMPLETED", check_in_at: "12:58", check_out_at: "14:00" },
  { id: 2, start_time: "13:00", end_time: "14:00", court_code: "S5", customer_name: "Lý Hoài Thương", contact_phone: "0975 663 280", booking_code: "LV261215-0D1M", status: "NO_SHOW_DUE" },
  { id: 3, start_time: "14:00", end_time: "15:00", court_code: "S1", customer_name: "Ngô Đức Mạnh", contact_phone: "0981 004 552", booking_code: "LV261214-M2PB", status: "IN_USE", check_in_at: "14:03" },
  { id: 4, start_time: "14:00", end_time: "16:00", court_code: "S2", customer_name: "Bùi Thanh Tâm", contact_phone: "0903 771 905", booking_code: "LV261212-AA3K", status: "IN_USE", check_in_at: "13:57" },
  { id: 5, start_time: "15:00", end_time: "16:00", court_code: "S1", customer_name: "Phạm Gia Huy", contact_phone: "0912 336 105", booking_code: "LV261215-H3RC", status: "PENDING_VERIFICATION" },
  { id: 6, start_time: "15:00", end_time: "16:00", court_code: "S3", customer_name: "Khách vãng lai — Chú Sáu", contact_phone: "0918 345 012", booking_code: "LV261215-WK01", status: "CONFIRMED", is_walkin: true },
  { id: 7, start_time: "16:00", end_time: "17:00", court_code: "S4", customer_name: "Trịnh Mai Phương", contact_phone: "0934 118 660", booking_code: "LV261211-PL9Z", status: "CONFIRMED" },
  { id: 8, start_time: "17:00", end_time: "19:00", court_code: "S3", customer_name: "Đỗ Khánh Linh", contact_phone: "0987 552 019", booking_code: "LV261215-9WEA", status: "PENDING_VERIFICATION" },
  { id: 9, start_time: "17:00", end_time: "18:00", court_code: "S5", customer_name: "Lâm Chí Kiên", contact_phone: "0966 200 341", booking_code: "LV261210-7YHC", status: "CONFIRMED" },
  { id: 10, start_time: "18:00", end_time: "20:00", court_code: "S2", customer_name: "Trần Minh Anh", contact_phone: "0903 418 276", booking_code: "LV261215-7KQ2", status: "RESERVED" },
];

export const INITIAL_REFUNDS: RefundRequestRow[] = [
  { id: "RF-0192", booking_code: "LV261213-ND4C", customer_name: "Mai Xuân Trường", contact_phone: "0907 113 456", amount: 200000, reason: "Khách hủy trước 120 phút", hours_left: 3.2, status: "PENDING", recipient_bank: "Techcombank · 1903 5566 7788 01 · MAI XUAN TRUONG" },
  { id: "RF-0193", booking_code: "LV261214-0QWE", customer_name: "Khách vãng lai — Anh Tư", contact_phone: "0918 772 330", amount: 100000, reason: "Sự cố mất điện S4 (INC-014)", hours_left: 9.5, status: "PENDING", is_walkin: true },
  { id: "RF-0194", booking_code: "LV261215-H8UU", customer_name: "Đặng Thu Uyên", contact_phone: "0983 010 554", amount: 30000, reason: "Chuyển thừa so với đơn", hours_left: 21, status: "PROCESSING", claimed_by: "Nguyễn Thu Hà", recipient_bank: "MB Bank · 0983010554 · DANG THU UYEN" },
  { id: "RF-0188", booking_code: "LV261211-KK2L", customer_name: "Phan Quốc Việt", contact_phone: "0902 660 781", amount: 140000, reason: "Chuyển tiền sau khi đơn hết hạn (BR42)", hours_left: 0, status: "COMPLETED", completed_at: "14/12 16:02", recipient_bank: "VietinBank · 1088 2201 3345 · PHAN QUOC VIET" },
];

export const INITIAL_MAINTENANCES: MaintenanceRow[] = [
  { id: "MT-01", court_code: "S4", date_label: "16/12/2026", time_range: "06:00–09:00", reason: "Thay lưới & vệ sinh thảm Enlio", created_by: "Nguyễn Thu Hà" },
  { id: "MT-02", court_code: "S5", date_label: "18/12/2026", time_range: "19:00–21:00", reason: "Bảo trì dàn đèn LED chống chói", created_by: "Lê Quốc Bảo" },
];
