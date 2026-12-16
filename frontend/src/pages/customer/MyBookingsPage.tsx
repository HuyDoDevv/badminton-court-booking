import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CancelBookingModal } from "../../components/booking/CancelBookingModal";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useToast } from "../../components/ui/ToastProvider";
import { useAuth } from "../../contexts/AuthContext";
import {
  cancelCustomerBooking,
  formatMoney,
  getCustomerBookings,
  type CancelBookingPayload,
  type CustomerBookingRecord,
} from "../../services/bookingService";

type FilterTab = "ALL" | "ACTIVE" | "COMPLETED" | "CLOSED_ALL";

const ACTIVE_STATUSES = [
  "PENDING_PAYMENT",
  "PENDING_VERIFICATION",
  "CONFIRMED",
  "IN_USE",
];
const CLOSED_STATUSES = ["CANCELLED", "EXPIRED", "NO_SHOW", "CLOSED"];

export function MyBookingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [bookings, setBookings] = useState<CustomerBookingRecord[]>(() =>
    getCustomerBookings()
  );
  const [cancelTarget, setCancelTarget] = useState<CustomerBookingRecord | null>(
    null
  );

  const rawStatus = searchParams.get("status") as FilterTab | null;
  const activeTab: FilterTab =
    rawStatus && ["ALL", "ACTIVE", "COMPLETED", "CLOSED_ALL"].includes(rawStatus)
      ? rawStatus
      : "ALL";

  const tabs = useMemo(
    () => [
      { key: "ALL" as FilterTab, label: "Tất cả", count: bookings.length },
      {
        key: "ACTIVE" as FilterTab,
        label: "Đang xử lý & sắp chơi",
        count: bookings.filter((b) => ACTIVE_STATUSES.includes(b.status)).length,
      },
      {
        key: "COMPLETED" as FilterTab,
        label: "Hoàn thành",
        count: bookings.filter((b) => b.status === "COMPLETED").length,
      },
      {
        key: "CLOSED_ALL" as FilterTab,
        label: "Đã hủy / Hết hạn / Vắng",
        count: bookings.filter((b) => CLOSED_STATUSES.includes(b.status)).length,
      },
    ],
    [bookings]
  );

  const filtered = useMemo(() => {
    if (activeTab === "ALL") return bookings;
    if (activeTab === "ACTIVE") {
      return bookings.filter((b) => ACTIVE_STATUSES.includes(b.status));
    }
    if (activeTab === "COMPLETED") {
      return bookings.filter((b) => b.status === "COMPLETED");
    }
    return bookings.filter((b) => CLOSED_STATUSES.includes(b.status));
  }, [bookings, activeTab]);

  const handleConfirmCancel = (payload: CancelBookingPayload) => {
    if (!cancelTarget) return;
    const updated = cancelCustomerBooking(cancelTarget.code, payload);
    setBookings([...updated]);
    toast(
      `Đã hủy đơn ${cancelTarget.code}`,
      `Yêu cầu hoàn ${formatMoney(cancelTarget.total_amount)} đã được tạo (hạn 24 giờ).`
    );
    setCancelTarget(null);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-7 sm:px-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Tài khoản · {user?.full_name ?? "Khách hàng"}</span>
          <h1 className="mt-2 text-[28px] font-bold tracking-[-0.025em]">
            Đơn đặt sân của tôi
          </h1>
        </div>
        <Link to="/booking">
          <Button variant="primary">
            <Icon name="plus" size="sm" />
            Đặt thêm sân
          </Button>
        </Link>
      </div>

      {/* Filter tabs synced with ?status= */}
      <div className="no-scrollbar mt-5 flex gap-6 overflow-x-auto border-b border-line">
        {tabs.map((tab) => {
          const isOn = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() =>
                setSearchParams(
                  tab.key === "ALL" ? {} : { status: tab.key },
                  { replace: true }
                )
              }
              className={`relative inline-flex items-center gap-2 pt-2.5 pb-3 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isOn ? "text-ink" : "text-ink-3 hover:text-ink"
              }`}
            >
              {tab.label}
              <span className="rounded-full bg-paper-2 px-1.5 py-0.5 text-[11px] font-semibold text-ink-3">
                {tab.count}
              </span>
              {isOn && (
                <span className="absolute right-0 -bottom-px left-0 h-0.5 rounded-full bg-ink" />
              )}
            </button>
          );
        })}
      </div>

      {/* List */}
      <div className="mt-4 space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-[14px] border border-line bg-white px-6 py-12 text-center">
            <p className="text-sm text-ink-3">
              Không có đơn nào trong nhóm trạng thái này.
            </p>
            <div className="mt-4">
              <Link to="/booking">
                <Button variant="primary" size="sm">
                  Đặt sân ngay
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          filtered.map((b) => {
            const [dd, mm, yyyy] = b.booking_date.split("/");
            const isUrgent = b.status === "PENDING_PAYMENT";

            return (
              <div
                key={b.code}
                className={`grid grid-cols-1 items-center gap-4 rounded-[14px] border border-line bg-white px-5 py-4 transition-colors hover:border-ink-4 md:grid-cols-[112px_minmax(0,1fr)_auto] md:gap-5 ${
                  isUrgent ? "border-l-[3px] border-l-[#94600B]" : ""
                }`}
              >
                {/* Date column */}
                <div className="flex items-baseline gap-2.5 border-b border-dashed border-line-2 pb-2.5 md:block md:border-r md:border-b-0 md:pr-4 md:pb-0">
                  <div className="text-[11px] font-bold tracking-[0.08em] text-ink-3 uppercase">
                    {b.weekday_label}
                  </div>
                  <div className="font-display-num my-0.5 text-[34px] leading-none font-semibold">
                    {dd}/{mm}
                  </div>
                  <div className="text-[11.5px] text-ink-4">{yyyy}</div>
                </div>

                {/* Middle detail */}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-[15px] font-semibold text-ink">
                      {b.code}
                    </span>
                    <StatusBadge
                      status={b.status}
                      pulse={b.status === "PENDING_PAYMENT" || b.status === "IN_USE"}
                    />
                    <span className="text-xs text-ink-3">
                      Đặt lúc {b.created_at_label}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {b.items.map((item, i) => (
                      <span
                        key={`${b.code}-${i}`}
                        className="inline-flex h-[26px] items-center gap-1.5 rounded-[6px] border border-line bg-paper px-2.5 text-[12.5px]"
                      >
                        <b className="font-display text-[15px] font-bold text-court-800">
                          {item.court_code}
                        </b>
                        <span className="tabular-nums">
                          {item.start_time}–{item.end_time}
                        </span>
                      </span>
                    ))}
                  </div>

                  {b.refund_note && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-ink-3">
                      <Icon name="checkCircle" size="sm" className="text-court-700" />
                      <span>{b.refund_note}</span>
                    </div>
                  )}

                  {isUrgent && (
                    <div className="mt-2 text-xs font-semibold text-[#94600B]">
                      Đang giữ chỗ 15 phút — gửi mã giao dịch trước khi hết giờ.
                    </div>
                  )}
                </div>

                {/* Right price & actions */}
                <div className="flex items-center justify-between gap-3 md:flex-col md:items-end md:gap-2.5">
                  <div className="font-display-num text-[28px] leading-none font-semibold">
                    {formatMoney(b.total_amount)}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {b.status === "PENDING_PAYMENT" ? (
                      <Link to={`/bookings/${b.code}?s=PENDING_PAYMENT`}>
                        <Button variant="primary" size="sm">
                          Thanh toán ngay
                          <Icon name="arrowR" size="sm" />
                        </Button>
                      </Link>
                    ) : b.status === "CONFIRMED" ? (
                      <>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setCancelTarget(b)}
                        >
                          Hủy đơn
                        </Button>
                        <Link to={`/bookings/${b.code}?s=CONFIRMED`}>
                          <Button variant="secondary" size="sm">
                            Chi tiết
                          </Button>
                        </Link>
                      </>
                    ) : (
                      <Link to={`/bookings/${b.code}?s=${b.status}`}>
                        <Button variant="secondary" size="sm">
                          Xem chi tiết
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <CancelBookingModal
        open={cancelTarget !== null}
        bookingCode={cancelTarget?.code ?? ""}
        refundAmount={cancelTarget?.total_amount ?? 0}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
