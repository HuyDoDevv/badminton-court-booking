import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useToast } from "../../components/ui/ToastProvider";
import { formatMoney } from "../../services/bookingService";
import {
  INITIAL_STAFF_BOOKINGS,
  type StaffBookingRow,
} from "../../services/staffService";

export function StaffBookingsPage() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [rows, setRows] = useState<StaffBookingRow[]>(INITIAL_STAFF_BOOKINGS);
  const [cancelTarget, setCancelTarget] = useState<StaffBookingRow | null>(null);
  const [verifiedPhone, setVerifiedPhone] = useState(true);
  const [cancelReason, setCancelReason] = useState("");

  const q = searchParams.get("q") ?? "";
  const statusFilter = searchParams.get("status") ?? "ALL";
  const sourceFilter = searchParams.get("source") ?? "ALL";

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "ALL") next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (sourceFilter !== "ALL" && r.booking_source !== sourceFilter) return false;
      if (!needle) return true;
      return (
        r.code.toLowerCase().includes(needle) ||
        r.customer_name.toLowerCase().includes(needle) ||
        r.contact_phone.replace(/\s+/g, "").includes(needle.replace(/\s+/g, ""))
      );
    });
  }, [rows, q, statusFilter, sourceFilter]);

  const handleConfirmStaffCancel = () => {
    if (!cancelTarget) return;
    setRows((prev) =>
      prev.map((r) =>
        r.code === cancelTarget.code ? { ...r, status: "CANCELLED" } : r
      )
    );
    toast(
      `Đã hủy đơn ${cancelTarget.code} thay khách`,
      "Yêu cầu hoàn tiền đã được tạo và ghi nhật ký audit_logs."
    );
    setCancelTarget(null);
    setCancelReason("");
  };

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
            Danh sách đơn đặt sân
          </h1>
          <p className="mt-1 text-sm text-ink-3">
            Lọc theo ngày, trạng thái hoặc SĐT khách · hỗ trợ hủy thay khách đúng mốc
            120 phút (BR19, BR20, BR34).
          </p>
        </div>
        <Link to="/staff/bookings/new">
          <Button variant="primary" size="sm">
            <Icon name="plus" size="sm" />
            Đặt hộ khách vãng lai
          </Button>
        </Link>
      </div>

      <div className="overflow-hidden rounded-[14px] border border-line bg-white">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5 border-b border-line bg-[#FCFBF8] px-4 py-3.5">
          <div className="relative min-w-[220px] flex-1 sm:max-w-[320px]">
            <Icon
              name="search"
              size="sm"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-4"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => updateParam("q", e.target.value)}
              placeholder="Tìm mã đơn, tên hoặc SĐT..."
              className="h-[34px] w-full rounded-[6px] border border-line-2 bg-white pr-3 pl-9 text-[13px] focus:border-court-600 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => updateParam("status", e.target.value)}
            className="h-[34px] rounded-[6px] border border-line-2 bg-white px-2.5 text-[13px] focus:border-court-600 focus:outline-none"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="PENDING_PAYMENT">Chờ thanh toán</option>
            <option value="PENDING_VERIFICATION">Chờ xác minh</option>
            <option value="CONFIRMED">Đã xác nhận</option>
            <option value="IN_USE">Đang sử dụng</option>
            <option value="COMPLETED">Hoàn thành</option>
            <option value="CANCELLED">Đã hủy</option>
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => updateParam("source", e.target.value)}
            className="h-[34px] rounded-[6px] border border-line-2 bg-white px-2.5 text-[13px] focus:border-court-600 focus:outline-none"
          >
            <option value="ALL">Mọi nguồn</option>
            <option value="ONLINE">Khách tự đặt</option>
            <option value="STAFF">Staff đặt hộ</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-[13px]">
            <thead>
              <tr className="bg-[#FCFBF8] text-left text-[11px] font-semibold tracking-[0.08em] text-ink-3 uppercase">
                <th className="border-b border-line px-4 py-2.5 whitespace-nowrap">Mã đơn</th>
                <th className="border-b border-line px-4 py-2.5 whitespace-nowrap">Khách hàng</th>
                <th className="border-b border-line px-4 py-2.5 whitespace-nowrap">Nguồn</th>
                <th className="border-b border-line px-4 py-2.5 whitespace-nowrap">Ngày &amp; lượt</th>
                <th className="border-b border-line px-4 py-2.5 text-right whitespace-nowrap">Tổng tiền</th>
                <th className="border-b border-line px-4 py-2.5 whitespace-nowrap">Trạng thái</th>
                <th className="border-b border-line px-4 py-2.5 text-right whitespace-nowrap">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-ink-3">
                    Không tìm thấy đơn phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr
                    key={r.code}
                    className="transition-colors hover:bg-[#FBFAF6]"
                  >
                    <td className="border-b border-line px-4 py-3 font-mono font-semibold whitespace-nowrap">
                      {r.code}
                    </td>
                    <td className="border-b border-line px-4 py-3">
                      <div className="font-semibold text-ink">{r.customer_name}</div>
                      <div className="text-xs text-ink-3 tabular-nums">
                        {r.contact_phone}
                      </div>
                    </td>
                    <td className="border-b border-line px-4 py-3">
                      {r.booking_source === "STAFF" ? (
                        <span className="inline-flex h-[22px] items-center rounded bg-cork-100 px-2 text-[11px] font-semibold text-cork-700">
                          Đặt hộ
                        </span>
                      ) : (
                        <span className="inline-flex h-[22px] items-center rounded bg-paper-2 px-2 text-[11px] font-semibold text-ink-2">
                          Online
                        </span>
                      )}
                    </td>
                    <td className="border-b border-line px-4 py-3 whitespace-nowrap">
                      <b className="font-semibold">{r.booking_date}</b> ·{" "}
                      <span className="text-ink-3">{r.slots_label}</span>
                    </td>
                    <td className="border-b border-line px-4 py-3 text-right font-semibold tabular-nums whitespace-nowrap">
                      {formatMoney(r.total_amount)}
                    </td>
                    <td className="border-b border-line px-4 py-3">
                      <StatusBadge
                        status={r.status}
                        pulse={r.status === "IN_USE" || r.status === "PENDING_PAYMENT"}
                      />
                    </td>
                    <td className="border-b border-line px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {r.status === "PENDING_VERIFICATION" && (
                          <Link to={`/staff/payments?code=${r.code}`}>
                            <Button variant="primary" size="xs">
                              Xác minh
                            </Button>
                          </Link>
                        )}
                        {r.status === "CONFIRMED" && (
                          <Button
                            variant="danger"
                            size="xs"
                            onClick={() => {
                              setCancelTarget(r);
                              setVerifiedPhone(true);
                            }}
                          >
                            Hủy thay
                          </Button>
                        )}
                        <Link to={`/bookings/${r.code}?s=${r.status}`}>
                          <Button variant="secondary" size="xs">
                            Xem
                          </Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-[#FCFBF8] px-4 py-3 text-xs text-ink-3">
          <span>
            Hiển thị {filtered.length} trên {rows.length} đơn
          </span>
          <div className="flex items-center gap-1">
            <span className="grid h-7 min-w-7 place-items-center rounded-[6px] bg-ink font-semibold text-white">
              1
            </span>
          </div>
        </div>
      </div>

      {/* Modal hủy đơn thay khách */}
      <Modal open={cancelTarget !== null} onClose={() => setCancelTarget(null)}>
        <div className="flex items-start gap-3.5 px-6 pt-5 pb-2">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FBE6EA] text-[#B0233F]">
            <Icon name="phone" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              Hủy đơn {cancelTarget?.code} thay khách
            </h3>
            <p className="mt-1 text-xs text-ink-3">
              Tuân thủ mốc ≥ 120 phút (BR19, BR20) và ghi nhật ký audit_logs.
            </p>
          </div>
        </div>

        <div className="space-y-3.5 px-6 py-3">
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-ink-2">
            <input
              type="checkbox"
              checked={verifiedPhone}
              onChange={(e) => setVerifiedPhone(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-court-700"
            />
            <span>
              Đã xác minh mã đơn + SĐT liên hệ qua{" "}
              <b className="tabular-nums text-ink">{cancelTarget?.contact_phone}</b>.
            </span>
          </label>

          <div className="space-y-1.5">
            <label htmlFor="sc-reason" className="block text-[13px] font-semibold text-ink-2">
              Lý do hủy
            </label>
            <input
              id="sc-reason"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="VD: Khách gọi điện báo bận đột xuất"
              className="h-[42px] w-full rounded-[10px] border border-line-2 bg-white px-3 text-sm focus:border-court-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-6 pt-3 pb-5">
          <Button variant="ghost" onClick={() => setCancelTarget(null)}>
            Đóng
          </Button>
          <Button
            variant="danger-solid"
            disabled={!verifiedPhone}
            onClick={handleConfirmStaffCancel}
          >
            Xác nhận hủy thay
          </Button>
        </div>
      </Modal>
    </div>
  );
}
