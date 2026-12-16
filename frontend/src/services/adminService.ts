import type { UserRole, UserStatus } from "../types/domain";

export interface OperatingHourRow {
  day_of_week: number;
  day_label: string;
  open_time: string;
  close_time: string;
  is_open: boolean;
}

export interface PriceRuleRow {
  id: string;
  courts_scope: string;
  days_scope: string;
  time_range: string;
  unit_price: number;
  category: string;
  is_peak: boolean;
}

export interface AdminUserRow {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  activity_note: string;
}

export interface RevenueDayPoint {
  date_label: string;
  collected_mil: number;
  refunded_mil: number;
}

export interface CourtEfficiencyRow {
  court_code: string;
  booked_pct: number;
  used_pct: number;
}

export interface AuditLogRow {
  id: string;
  created_at: string;
  actor_label: string;
  action: string;
  entity_type: string;
  entity_label: string;
  old_data: string;
  new_data: string;
}

export const INITIAL_OPERATING_HOURS: OperatingHourRow[] = [
  { day_of_week: 1, day_label: "Thứ Hai", open_time: "05:00", close_time: "23:00", is_open: true },
  { day_of_week: 2, day_label: "Thứ Ba", open_time: "05:00", close_time: "23:00", is_open: true },
  { day_of_week: 3, day_label: "Thứ Tư", open_time: "05:00", close_time: "23:00", is_open: true },
  { day_of_week: 4, day_label: "Thứ Năm", open_time: "05:00", close_time: "23:00", is_open: true },
  { day_of_week: 5, day_label: "Thứ Sáu", open_time: "05:00", close_time: "23:00", is_open: true },
  { day_of_week: 6, day_label: "Thứ Bảy", open_time: "05:00", close_time: "23:00", is_open: true },
  { day_of_week: 7, day_label: "Chủ nhật", open_time: "05:00", close_time: "23:00", is_open: true },
];

export const INITIAL_PRICE_RULES: PriceRuleRow[] = [
  { id: "PR-01", courts_scope: "S1–S5", days_scope: "Thứ 2 – Thứ 6", time_range: "05:00 – 17:00", unit_price: 70000, category: "Giờ thường", is_peak: false },
  { id: "PR-02", courts_scope: "S1–S5", days_scope: "Thứ 2 – Thứ 6", time_range: "17:00 – 23:00", unit_price: 100000, category: "Cao điểm", is_peak: true },
  { id: "PR-03", courts_scope: "S1–S5", days_scope: "Thứ 7, Chủ nhật", time_range: "05:00 – 17:00", unit_price: 100000, category: "Cuối tuần", is_peak: false },
  { id: "PR-04", courts_scope: "S1–S5", days_scope: "Thứ 7, Chủ nhật", time_range: "17:00 – 23:00", unit_price: 120000, category: "Cao điểm cuối tuần", is_peak: true },
];

export const INITIAL_ADMIN_USERS: AdminUserRow[] = [
  { id: 1, full_name: "Lê Quốc Bảo", email: "admin@badminton.local", phone: "0901 000 001", role: "ADMIN", status: "ACTIVE", activity_note: "—" },
  { id: 2, full_name: "Nguyễn Thu Hà", email: "staff@badminton.local", phone: "0901 222 334", role: "STAFF", status: "ACTIVE", activity_note: "—" },
  { id: 3, full_name: "Trần Minh Anh", email: "customer@badminton.local", phone: "0903 418 276", role: "CUSTOMER", status: "ACTIVE", activity_note: "14 đơn" },
  { id: 4, full_name: "Phạm Gia Huy", email: "huy.pham@gmail.com", phone: "0912 336 105", role: "CUSTOMER", status: "ACTIVE", activity_note: "8 đơn" },
  { id: 5, full_name: "Lý Hoài Thương", email: "thuong.ly@gmail.com", phone: "0975 663 280", role: "CUSTOMER", status: "LOCKED", activity_note: "3 đơn (2 no-show)" },
];

export const REPORT_REVENUE_SERIES: RevenueDayPoint[] = [
  { date_label: "09/12", collected_mil: 4.8, refunded_mil: 0.3 },
  { date_label: "10/12", collected_mil: 5.2, refunded_mil: 0.2 },
  { date_label: "11/12", collected_mil: 5.5, refunded_mil: 0.4 },
  { date_label: "12/12", collected_mil: 7.4, refunded_mil: 0.3 },
  { date_label: "13/12", collected_mil: 7.8, refunded_mil: 0.5 },
  { date_label: "14/12", collected_mil: 5.1, refunded_mil: 0.2 },
  { date_label: "15/12", collected_mil: 5.9, refunded_mil: 0.3 },
];

export const REPORT_COURT_EFFICIENCY: CourtEfficiencyRow[] = [
  { court_code: "S1", booked_pct: 78, used_pct: 74 },
  { court_code: "S2", booked_pct: 84, used_pct: 80 },
  { court_code: "S3", booked_pct: 81, used_pct: 76 },
  { court_code: "S4", booked_pct: 66, used_pct: 62 },
  { court_code: "S5", booked_pct: 61, used_pct: 55 },
];

export const INITIAL_AUDIT_LOGS: AuditLogRow[] = [
  {
    id: "AUD-892",
    created_at: "15/12 14:15",
    actor_label: "Nguyễn Thu Hà (STAFF)",
    action: "REFUND_BANK_UPDATED",
    entity_type: "refund_requests",
    entity_label: "refund_requests #RF-0193",
    old_data: '{\n  "bank_name": null,\n  "account_number": null,\n  "eligible_at": null\n}',
    new_data: '{\n  "bank_name": "Vietcombank",\n  "account_number": "0123889911",\n  "eligible_at": "2026-12-15T14:15:00+07:00"\n}',
  },
  {
    id: "AUD-891",
    created_at: "15/12 13:58",
    actor_label: "Lê Quốc Bảo (ADMIN)",
    action: "INCIDENT_PARTIAL_CANCEL",
    entity_type: "incidents",
    entity_label: "incidents #INC-014 (S4)",
    old_data: '{\n  "status": "IN_USE",\n  "check_in_at": "13:58",\n  "incident_id": null\n}',
    new_data: '{\n  "status": "CANCELLED",\n  "check_in_at": "13:58",\n  "incident_id": "INC-014"\n}',
  },
  {
    id: "AUD-890",
    created_at: "15/12 11:20",
    actor_label: "Lê Quốc Bảo (ADMIN)",
    action: "USER_LOCKED",
    entity_type: "users",
    entity_label: "users #thuong.ly",
    old_data: '{\n  "status": "ACTIVE",\n  "active_sessions": 2\n}',
    new_data: '{\n  "status": "LOCKED",\n  "active_sessions": 0\n}',
  },
  {
    id: "AUD-889",
    created_at: "14/12 16:02",
    actor_label: "Nguyễn Thu Hà (STAFF)",
    action: "REFUND_COMPLETED",
    entity_type: "refund_requests",
    entity_label: "refund_requests #RF-0188",
    old_data: '{\n  "status": "PROCESSING",\n  "bank_reference": null\n}',
    new_data: '{\n  "status": "COMPLETED",\n  "bank_reference": "FT26342110987"\n}',
  },
];
