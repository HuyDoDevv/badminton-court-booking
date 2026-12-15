export type UserRole = "CUSTOMER" | "STAFF" | "ADMIN";

export type UserStatus = "ACTIVE" | "LOCKED";

export interface UserProfile {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
}

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "PENDING_VERIFICATION"
  | "CONFIRMED"
  | "IN_USE"
  | "COMPLETED"
  | "CANCELLED"
  | "EXPIRED"
  | "NO_SHOW"
  | "CLOSED";

export type BookingDetailStatus =
  | "RESERVED"
  | "CONFIRMED"
  | "IN_USE"
  | "COMPLETED"
  | "NO_SHOW"
  | "CANCELLED"
  | "EXPIRED";

export type CourtSlotStatus =
  | "AVAILABLE"
  | "HELD"
  | "BOOKED"
  | "IN_USE"
  | "BLOCKED";

export type RefundStatus =
  | "PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "REQUIRES_REVIEW";

export type BadgeStatus =
  | BookingStatus
  | BookingDetailStatus
  | CourtSlotStatus
  | RefundStatus;

export interface NotificationItem {
  id: number;
  title: string;
  body: string;
  created_at: string;
  type: "hold" | "verify" | "ok" | "refund" | "warn";
  is_read: boolean;
  link_to?: string;
}
