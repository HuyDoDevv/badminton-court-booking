import type { BadgeStatus } from "../../types/domain";

const STATUS_META: Record<
  BadgeStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  PENDING_PAYMENT: {
    label: "Chờ thanh toán",
    bg: "bg-[#FBEFD5]",
    text: "text-[#94600B]",
    dot: "bg-[#94600B]",
  },
  PENDING_VERIFICATION: {
    label: "Chờ xác minh",
    bg: "bg-[#FCE6D6]",
    text: "text-[#A4460F]",
    dot: "bg-[#A4460F]",
  },
  CONFIRMED: {
    label: "Đã xác nhận",
    bg: "bg-[#E1EAFB]",
    text: "text-[#1F4FA8]",
    dot: "bg-[#1F4FA8]",
  },
  IN_USE: {
    label: "Đang sử dụng",
    bg: "bg-[#E7E5FA]",
    text: "text-[#4338A8]",
    dot: "bg-[#4338A8]",
  },
  COMPLETED: {
    label: "Hoàn thành",
    bg: "bg-[#DDF1E6]",
    text: "text-[#0E6B47]",
    dot: "bg-[#0E6B47]",
  },
  CANCELLED: {
    label: "Đã hủy",
    bg: "bg-[#ECEDEA]",
    text: "text-[#4D5652]",
    dot: "bg-[#4D5652]",
  },
  EXPIRED: {
    label: "Hết hạn giữ chỗ",
    bg: "bg-[#ECEDEA]",
    text: "text-[#4D5652]",
    dot: "bg-[#4D5652]",
  },
  NO_SHOW: {
    label: "Vắng mặt",
    bg: "bg-[#FBE6EA]",
    text: "text-[#B0233F]",
    dot: "bg-[#B0233F]",
  },
  CLOSED: {
    label: "Đã đóng",
    bg: "bg-[#FBE6EA]",
    text: "text-[#B0233F]",
    dot: "bg-[#B0233F]",
  },
  RESERVED: {
    label: "Đang giữ",
    bg: "bg-[#FBEFD5]",
    text: "text-[#94600B]",
    dot: "bg-[#94600B]",
  },
  AVAILABLE: {
    label: "Còn trống",
    bg: "bg-court-100",
    text: "text-court-800",
    dot: "bg-court-700",
  },
  HELD: {
    label: "Đang giữ chỗ",
    bg: "bg-[#FBEFD5]",
    text: "text-[#94600B]",
    dot: "bg-[#94600B]",
  },
  BOOKED: {
    label: "Đã đặt",
    bg: "bg-[#ECEDEA]",
    text: "text-[#4D5652]",
    dot: "bg-[#4D5652]",
  },
  BLOCKED: {
    label: "Tạm khóa",
    bg: "bg-[#FBE6EA]",
    text: "text-[#B0233F]",
    dot: "bg-[#B0233F]",
  },
  PENDING: {
    label: "Chờ xử lý",
    bg: "bg-[#FBEFD5]",
    text: "text-[#94600B]",
    dot: "bg-[#94600B]",
  },
  PROCESSING: {
    label: "Đang xử lý",
    bg: "bg-[#E1EAFB]",
    text: "text-[#1F4FA8]",
    dot: "bg-[#1F4FA8]",
  },
  REQUIRES_REVIEW: {
    label: "Cần rà soát",
    bg: "bg-[#FBE6EA]",
    text: "text-[#B0233F]",
    dot: "bg-[#B0233F]",
  },
};

interface StatusBadgeProps {
  status: BadgeStatus;
  pulse?: boolean;
  labelOverride?: string;
  className?: string;
}

export function StatusBadge({
  status,
  pulse = false,
  labelOverride,
  className = "",
}: StatusBadgeProps) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex h-[22px] items-center gap-1.5 rounded-full px-2 text-[11px] font-semibold tracking-[0.02em] whitespace-nowrap ${meta.bg} ${meta.text} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${meta.dot} ${pulse ? "animate-pulse" : ""}`}
      />
      {labelOverride ?? meta.label}
    </span>
  );
}
