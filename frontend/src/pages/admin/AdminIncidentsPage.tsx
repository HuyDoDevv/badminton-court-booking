import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useToast } from "../../components/ui/ToastProvider";
import { COURTS, formatMoney, HOURS, pad2 } from "../../services/bookingService";
import type { BookingDetailStatus } from "../../types/domain";

interface AffectedDetailPreview {
  id: number;
  court_code: string;
  start_hour: number;
  end_hour: number;
  customer_name: string;
  booking_code: string;
  check_in_at?: string;
  status: BookingDetailStatus;
  refund_amount: number;
}

const SAMPLE_DETAILS: AffectedDetailPreview[] = [
  {
    id: 1,
    court_code: "S2",
    start_hour: 14,
    end_hour: 15,
    customer_name: "Bùi Thanh Tâm",
    booking_code: "LV261212-AA3K",
    check_in_at: "13:57",
    status: "IN_USE",
    refund_amount: 70000,
  },
  {
    id: 2,
    court_code: "S2",
    start_hour: 15,
    end_hour: 16,
    customer_name: "Bùi Thanh Tâm",
    booking_code: "LV261212-AA3K",
    status: "CONFIRMED",
    refund_amount: 70000,
  },
  {
    id: 3,
    court_code: "S1",
    start_hour: 14,
    end_hour: 15,
    customer_name: "Ngô Đức Mạnh",
    booking_code: "LV261214-M2PB",
    check_in_at: "14:03",
    status: "IN_USE",
    refund_amount: 70000,
  },
  {
    id: 4,
    court_code: "S3",
    start_hour: 15,
    end_hour: 16,
    customer_name: "Khách vãng lai — Chú Sáu",
    booking_code: "LV261215-WK01",
    status: "CONFIRMED",
    refund_amount: 70000,
  },
];

export function AdminIncidentsPage() {
  const { toast } = useToast();

  const [courtCode, setCourtCode] = useState("S2");
  const [dateIso, setDateIso] = useState("2026-12-15");
  const [startHour, setStartHour] = useState(14);
  const [endHour, setEndHour] = useState(16);
  const [reason, setReason] = useState(
    "Mất điện nhánh đèn sân S2 đột xuất do chập tụ, cần ngưng sân để thợ điện xử lý an toàn."
  );
  const [cancelledIds, setCancelledIds] = useState<Set<number>>(() => new Set());
  const [errMsg, setErrMsg] = useState("");

  const affected = useMemo(
    () =>
      SAMPLE_DETAILS.filter(
        (d) =>
          d.court_code === courtCode &&
          d.start_hour < endHour &&
          d.end_hour > startHour
      ).map((d) =>
        cancelledIds.has(d.id) ? { ...d, status: "CANCELLED" as const } : d
      ),
    [courtCode, startHour, endHour, cancelledIds]
  );

  const pendingRefundTotal = affected
    .filter((d) => d.status !== "CANCELLED")
    .reduce((sum, d) => sum + d.refund_amount, 0);

  const handleConfirmIncident = (e: FormEvent) => {
    e.preventDefault();
    if (endHour <= startHour) {
      setErrMsg("Giờ kết thúc phải lớn hơn giờ bắt đầu.");
      return;
    }
    if (reason.trim().length < 5) {
      setErrMsg("Nhập mô tả sự cố để gửi thông báo đến khách hàng.");
      return;
    }
    setErrMsg("");

    const toCancel = affected.filter((d) => d.status !== "CANCELLED");
    setCancelledIds((prev) => {
      const next = new Set(prev);
      toCancel.forEach((d) => next.add(d.id));
      return next;
    });

    toast(
      "Đã xác nhận sự cố INC-015",
      toCancel.length > 0
        ? `Hủy ${toCancel.length} lượt bị ảnh hưởng trên ${courtCode} và tạo yêu cầu hoàn 100% (${formatMoney(pendingRefundTotal)}).`
        : `Đã khóa khung giờ ${pad2(startHour)}:00–${pad2(endHour)}:00 trên ${courtCode} thành BLOCKED.`,
      "warn"
    );
  };

  return (
    <div className="min-w-0 space-y-5">
      <div>
        <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
          Ghi nhận sự cố &amp; hủy lượt bị ảnh hưởng
        </h1>
        <p className="mt-1 text-sm text-ink-3">
          Chỉ Admin được thực hiện · không áp dụng mốc 2 giờ · hỗ trợ hủy riêng lượt
          bị ảnh hưởng kể cả khi đang chơi (<span className="font-mono">IN_USE</span>{" "}
          — BR38, BR45, BR61).
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        {/* Step 1: Incident form */}
        <div className="rounded-[14px] border border-line bg-white">
          <div className="flex items-center gap-2 border-b border-line px-5 py-3.5 text-[15px] font-semibold">
            <Icon name="bolt" size="sm" />
            Bước 1 · Chọn sân &amp; khoảng thời gian sự cố
          </div>

          <form onSubmit={handleConfirmIncident} noValidate className="space-y-4 p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="inc-court" className="block text-[13px] font-semibold text-ink-2">
                  Sân gặp sự cố
                </label>
                <select
                  id="inc-court"
                  value={courtCode}
                  onChange={(e) => setCourtCode(e.target.value)}
                  className="h-[42px] w-full rounded-[10px] border border-line-2 bg-white px-3 text-sm focus:border-court-600 focus:outline-none"
                >
                  {COURTS.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="inc-date" className="block text-[13px] font-semibold text-ink-2">
                  Ngày xảy ra
                </label>
                <input
                  id="inc-date"
                  type="date"
                  value={dateIso}
                  onChange={(e) => setDateIso(e.target.value)}
                  className="h-[42px] w-full rounded-[10px] border border-line-2 bg-white px-3 text-sm focus:border-court-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="inc-s" className="block text-[13px] font-semibold text-ink-2">
                  Từ giờ
                </label>
                <select
                  id="inc-s"
                  value={startHour}
                  onChange={(e) => setStartHour(Number(e.target.value))}
                  className="h-[42px] w-full rounded-[10px] border border-line-2 bg-white px-3 text-sm tabular-nums focus:border-court-600 focus:outline-none"
                >
                  {HOURS.map((h) => (
                    <option key={h} value={h}>
                      {pad2(h)}:00
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="inc-e" className="block text-[13px] font-semibold text-ink-2">
                  Đến giờ
                </label>
                <select
                  id="inc-e"
                  value={endHour}
                  onChange={(e) => setEndHour(Number(e.target.value))}
                  className="h-[42px] w-full rounded-[10px] border border-line-2 bg-white px-3 text-sm tabular-nums focus:border-court-600 focus:outline-none"
                >
                  {HOURS.map((h) => (
                    <option key={h + 1} value={h + 1}>
                      {pad2(h + 1)}:00
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inc-reason" className="block text-[13px] font-semibold text-ink-2">
                Mô tả sự cố (gửi thông báo khách)
              </label>
              <textarea
                id="inc-reason"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-[10px] border border-line-2 bg-white px-3 py-2.5 text-sm focus:border-court-600 focus:outline-none"
              />
            </div>

            {errMsg && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#B0233F]">
                <Icon name="alert" size="sm" />
                {errMsg}
              </p>
            )}

            <div className="flex gap-2.5 rounded-[10px] border border-[#F0AEBB] bg-[#FBE6EA] px-3.5 py-3 text-xs leading-relaxed text-[#6E1426]">
              <Icon name="alert" size="sm" className="mt-0.5 shrink-0" />
              <div>
                <b>Lưu ý BR61:</b> Lượt đang chơi (IN_USE) bị gián đoạn sẽ chuyển sang
                CANCELLED gắn <span className="font-mono">incident_id</span>, giữ nguyên{" "}
                <span className="font-mono">check_in_at</span> và hoàn 100%. Các lượt
                khác cùng đơn không bị ảnh hưởng vẫn giữ nguyên.
              </div>
            </div>

            <Button type="submit" variant="danger-solid" size="lg" block>
              Xác nhận sự cố &amp; hoàn 100% các lượt ảnh hưởng
            </Button>
          </form>
        </div>

        {/* Step 2: Affected preview */}
        <div className="overflow-hidden rounded-[14px] border border-line bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
            <h2 className="text-[15px] font-semibold">
              Bước 2 · Xem trước lượt bị ảnh hưởng
            </h2>
            <span className="rounded bg-[#FBE6EA] px-2 py-0.5 text-[11px] font-semibold text-[#B0233F]">
              {affected.length} lượt · hoàn {formatMoney(pendingRefundTotal)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-0 text-[13px]">
              <thead>
                <tr className="bg-[#FCFBF8] text-left text-[11px] font-semibold tracking-[0.08em] text-ink-3 uppercase">
                  <th className="border-b border-line px-4 py-2.5">Lượt</th>
                  <th className="border-b border-line px-4 py-2.5">Khách &amp; đơn</th>
                  <th className="border-b border-line px-4 py-2.5">Hiện tại</th>
                  <th className="border-b border-line px-4 py-2.5 text-right">
                    Hoàn 100%
                  </th>
                </tr>
              </thead>
              <tbody>
                {affected.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-ink-3">
                      Không có lượt đặt nào bị ảnh hưởng trên {courtCode} khung{" "}
                      {pad2(startHour)}:00–{pad2(endHour)}:00.
                    </td>
                  </tr>
                ) : (
                  affected.map((d) => (
                    <tr key={d.id} className="hover:bg-[#FBFAF6]">
                      <td className="border-b border-line px-4 py-3 whitespace-nowrap">
                        <b className="font-semibold">{d.court_code}</b> ·{" "}
                        <span className="tabular-nums">
                          {pad2(d.start_hour)}:00–{pad2(d.end_hour)}:00
                        </span>
                      </td>
                      <td className="border-b border-line px-4 py-3">
                        <div className="font-semibold text-ink">{d.customer_name}</div>
                        <div className="font-mono text-xs text-ink-3">
                          {d.booking_code}
                          {d.check_in_at ? ` · vào ${d.check_in_at}` : ""}
                        </div>
                      </td>
                      <td className="border-b border-line px-4 py-3">
                        <StatusBadge
                          status={d.status}
                          pulse={d.status === "IN_USE"}
                        />
                      </td>
                      <td className="border-b border-line px-4 py-3 text-right font-semibold tabular-nums">
                        {formatMoney(d.refund_amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-line bg-[#FCFBF8] px-5 py-3 text-xs text-ink-3">
            Sẽ khóa các khung giờ tương ứng trên {courtCode} thành{" "}
            <span className="font-mono">BLOCKED</span> và gửi thông báo ngay cho khách.
          </div>
        </div>
      </div>
    </div>
  );
}
