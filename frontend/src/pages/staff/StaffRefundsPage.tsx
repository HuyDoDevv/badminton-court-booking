import { useMemo, useState, type FormEvent } from "react";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useToast } from "../../components/ui/ToastProvider";
import { useAuth } from "../../contexts/AuthContext";
import {
  formatDuration,
  formatHM,
  formatMoney,
} from "../../services/bookingService";
import {
  INITIAL_REFUNDS,
  type RefundRequestRow,
} from "../../services/staffService";

type RefundFilter = "ALL" | "PENDING" | "PROCESSING" | "COMPLETED";

export function StaffRefundsPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [rows, setRows] = useState<RefundRequestRow[]>(INITIAL_REFUNDS);
  const [filter, setFilter] = useState<RefundFilter>("ALL");

  // Modal 1: Add recipient bank for walk-in customer (BR63)
  const [bankTarget, setBankTarget] = useState<RefundRequestRow | null>(null);
  const [phoneVerified, setPhoneVerified] = useState(true);
  const [bankName, setBankName] = useState("Vietcombank");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [bankErr, setBankErr] = useState<{ acc?: string; holder?: string }>({});

  // Modal 2: Confirm refund bank reference
  const [confirmTarget, setConfirmTarget] = useState<RefundRequestRow | null>(null);
  const [refundRef, setRefundRef] = useState("");
  const [refErr, setRefErr] = useState("");

  const filtered = useMemo(() => {
    if (filter === "ALL") return rows;
    return rows.filter((r) => r.status === filter);
  }, [rows, filter]);

  const counts = useMemo(
    () => ({
      ALL: rows.length,
      PENDING: rows.filter((r) => r.status === "PENDING").length,
      PROCESSING: rows.filter((r) => r.status === "PROCESSING").length,
      COMPLETED: rows.filter((r) => r.status === "COMPLETED").length,
    }),
    [rows]
  );

  const handleSaveBank = (e: FormEvent) => {
    e.preventDefault();
    if (!bankTarget) return;
    const err: { acc?: string; holder?: string } = {};
    if (accountNumber.replace(/\s+/g, "").length < 6) {
      err.acc = "Nhập số tài khoản nhận hoàn hợp lệ.";
    }
    if (accountHolder.trim().length < 2) {
      err.holder = "Nhập tên chủ tài khoản không dấu.";
    }
    setBankErr(err);
    if (Object.keys(err).length > 0) return;

    const formatted = `${bankName} · ${accountNumber.trim()} · ${accountHolder
      .trim()
      .toUpperCase()}`;
    setRows((prev) =>
      prev.map((r) =>
        r.id === bankTarget.id
          ? { ...r, recipient_bank: formatted, hours_left: 24 }
          : r
      )
    );
    toast(
      `Đã lưu STK nhận hoàn cho ${bankTarget.id}`,
      "Mốc hạn 24 giờ bắt đầu tính từ bây giờ và đã ghi audit_logs (BR63)."
    );
    setBankTarget(null);
    setAccountNumber("");
    setAccountHolder("");
    setBankErr({});
  };

  const handleClaim = (item: RefundRequestRow) => {
    const actor = user?.full_name ?? "Nguyễn Thu Hà";
    setRows((prev) =>
      prev.map((r) =>
        r.id === item.id
          ? { ...r, status: "PROCESSING", claimed_by: actor }
          : r
      )
    );
    toast(
      `Đã nhận xử lý ${item.id}`,
      `Trạng thái chuyển sang PROCESSING bởi ${actor} (khóa nguyên tử).`
    );
  };

  const handleConfirmRefund = (e: FormEvent) => {
    e.preventDefault();
    if (!confirmTarget) return;
    if (!refundRef.trim()) {
      setRefErr("Nhập mã giao dịch chuyển hoàn (duy nhất).");
      return;
    }
    setRefErr("");
    const doneAt = `Hôm nay ${formatHM(new Date())}`;
    setRows((prev) =>
      prev.map((r) =>
        r.id === confirmTarget.id
          ? { ...r, status: "COMPLETED", hours_left: 0, completed_at: doneAt }
          : r
      )
    );
    toast(
      `Đã hoàn tất hoàn tiền ${confirmTarget.id}`,
      `Mã GD ${refundRef.trim()} · Thông báo đã được gửi đến khách hàng.`
    );
    setConfirmTarget(null);
    setRefundRef("");
  };

  const tabs: Array<{ key: RefundFilter; label: string }> = [
    { key: "ALL", label: `Tất cả (${counts.ALL})` },
    { key: "PENDING", label: `Chờ xử lý (${counts.PENDING})` },
    { key: "PROCESSING", label: `Đang xử lý (${counts.PROCESSING})` },
    { key: "COMPLETED", label: `Đã hoàn (${counts.COMPLETED})` },
  ];

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
            Yêu cầu hoàn tiền
          </h1>
          <p className="mt-1 text-sm text-ink-3">
            Hạn xử lý 24 giờ kể từ khi đủ thông tin STK · Quy trình 3 bước: Nhập STK
            (nếu vãng lai, BR63) → Nhận xử lý → Nhập mã GD đã chuyển.
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-0.5 rounded-[10px] bg-paper-2 p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setFilter(t.key)}
              className={`h-[30px] rounded-[7px] px-3 text-xs font-semibold transition-colors cursor-pointer ${
                filter === t.key
                  ? "bg-white text-ink shadow-xs"
                  : "text-ink-3 hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-[14px] border border-line bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-[13px]">
            <thead>
              <tr className="bg-[#FCFBF8] text-left text-[11px] font-semibold tracking-[0.08em] text-ink-3 uppercase">
                <th className="border-b border-line px-4 py-2.5 whitespace-nowrap">Mã yêu cầu</th>
                <th className="border-b border-line px-4 py-2.5 whitespace-nowrap">Khách &amp; lý do</th>
                <th className="border-b border-line px-4 py-2.5 whitespace-nowrap">Tài khoản nhận hoàn</th>
                <th className="border-b border-line px-4 py-2.5 text-right whitespace-nowrap">Số tiền</th>
                <th className="border-b border-line px-4 py-2.5 whitespace-nowrap">Hạn 24h</th>
                <th className="border-b border-line px-4 py-2.5 whitespace-nowrap">Tiến độ</th>
                <th className="border-b border-line px-4 py-2.5 text-right whitespace-nowrap">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const isUrgent = r.status !== "COMPLETED" && r.hours_left > 0 && r.hours_left < 6;
                const step1Done = Boolean(r.recipient_bank);
                const step2Done = r.status === "PROCESSING" || r.status === "COMPLETED";
                const step3Done = r.status === "COMPLETED";

                return (
                  <tr key={r.id} className="transition-colors hover:bg-[#FBFAF6]">
                    <td className="border-b border-line px-4 py-3 whitespace-nowrap">
                      <div className="font-mono font-semibold text-ink">{r.id}</div>
                      <div className="font-mono text-xs text-ink-3">{r.booking_code}</div>
                    </td>

                    <td className="border-b border-line px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5 font-semibold text-ink">
                        <span>{r.customer_name}</span>
                        {r.is_walkin && (
                          <span className="rounded bg-cork-100 px-1.5 py-0.5 text-[10.5px] font-semibold text-cork-700">
                            Vãng lai
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-ink-3">{r.reason}</div>
                    </td>

                    <td className="border-b border-line px-4 py-3">
                      {r.recipient_bank ? (
                        <div className="text-xs font-semibold text-ink">
                          {r.recipient_bank}
                        </div>
                      ) : (
                        <span className="inline-flex h-[22px] items-center rounded bg-[#FBE6EA] px-2 text-[11px] font-semibold text-[#B0233F]">
                          Chưa có STK · chưa tính 24h
                        </span>
                      )}
                    </td>

                    <td className="border-b border-line px-4 py-3 text-right font-semibold tabular-nums whitespace-nowrap">
                      {formatMoney(r.amount)}
                    </td>

                    <td className="border-b border-line px-4 py-3 whitespace-nowrap">
                      {r.status === "COMPLETED" ? (
                        <StatusBadge status="COMPLETED" labelOverride="Đã hoàn" />
                      ) : !r.recipient_bank ? (
                        <span className="text-xs text-ink-3">Chờ STK</span>
                      ) : (
                        <span
                          className={`font-semibold tabular-nums ${
                            isUrgent ? "text-[#B0233F]" : "text-ink"
                          }`}
                        >
                          Còn {formatDuration(Math.round(r.hours_left * 60))}
                        </span>
                      )}
                    </td>

                    <td className="border-b border-line px-4 py-3 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold">
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            step1Done
                              ? "bg-[#DDF1E6] text-[#0E6B47]"
                              : "bg-ink text-white"
                          }`}
                        >
                          1. STK
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            step2Done
                              ? "bg-[#DDF1E6] text-[#0E6B47]"
                              : step1Done
                                ? "bg-ink text-white"
                                : "bg-paper-2 text-ink-3"
                          }`}
                        >
                          2. Claim
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            step3Done
                              ? "bg-[#DDF1E6] text-[#0E6B47]"
                              : r.status === "PROCESSING"
                                ? "bg-ink text-white"
                                : "bg-paper-2 text-ink-3"
                          }`}
                        >
                          3. Mã GD
                        </span>
                      </div>
                    </td>

                    <td className="border-b border-line px-4 py-3 text-right whitespace-nowrap">
                      {!r.recipient_bank ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setBankTarget(r);
                            setPhoneVerified(true);
                            setBankErr({});
                          }}
                        >
                          <Icon name="edit" size="sm" />
                          Nhập STK thay (BR63)
                        </Button>
                      ) : r.status === "PENDING" ? (
                        <Button variant="ink" size="sm" onClick={() => handleClaim(r)}>
                          Nhận xử lý (Claim)
                        </Button>
                      ) : r.status === "PROCESSING" ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setConfirmTarget(r);
                            setRefundRef("");
                            setRefErr("");
                          }}
                        >
                          Nhập mã GD đã hoàn
                        </Button>
                      ) : (
                        <span className="text-xs text-ink-3">
                          Xong {r.completed_at}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: Add Bank for walk-in (BR63) */}
      <Modal open={bankTarget !== null} onClose={() => setBankTarget(null)}>
        <div className="flex items-start gap-3.5 px-6 pt-5 pb-2">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cork-100 text-cork-700">
            <Icon name="bank" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              Nhập STK nhận hoàn thay khách ({bankTarget?.id})
            </h3>
            <p className="mt-1 text-xs text-ink-3">
              Chỉ áp dụng cho khách đặt hộ không có tài khoản (BR63) · ghi audit_logs.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveBank} noValidate>
          <div className="space-y-3.5 px-6 py-3">
            <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-ink-2">
              <input
                type="checkbox"
                checked={phoneVerified}
                onChange={(e) => setPhoneVerified(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-court-700"
              />
              <span>
                Đã gọi xác minh qua SĐT liên hệ{" "}
                <b className="tabular-nums text-ink">{bankTarget?.contact_phone}</b>.
              </span>
            </label>

            <div className="space-y-1.5">
              <label htmlFor="sb-bank" className="block text-[13px] font-semibold text-ink-2">
                Ngân hàng
              </label>
              <select
                id="sb-bank"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="h-[42px] w-full rounded-[10px] border border-line-2 bg-white px-3 text-sm focus:border-court-600 focus:outline-none"
              >
                <option value="Vietcombank">Vietcombank</option>
                <option value="MB Bank">MB Bank</option>
                <option value="BIDV">BIDV</option>
                <option value="Techcombank">Techcombank</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="sb-acc" className="block text-[13px] font-semibold text-ink-2">
                  Số tài khoản
                </label>
                <input
                  id="sb-acc"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="0123 456 789"
                  className={`h-[42px] w-full rounded-[10px] border bg-white px-3 font-mono text-sm focus:border-court-600 focus:outline-none ${
                    bankErr.acc ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                  }`}
                />
                {bankErr.acc && (
                  <p className="text-xs font-medium text-[#B0233F]">{bankErr.acc}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sb-holder" className="block text-[13px] font-semibold text-ink-2">
                  Chủ tài khoản
                </label>
                <input
                  id="sb-holder"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  placeholder="NGUYEN VAN TU"
                  className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm uppercase focus:border-court-600 focus:outline-none ${
                    bankErr.holder ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                  }`}
                />
                {bankErr.holder && (
                  <p className="text-xs font-medium text-[#B0233F]">{bankErr.holder}</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 px-6 pt-3 pb-5">
            <Button variant="ghost" onClick={() => setBankTarget(null)}>
              Hủy
            </Button>
            <Button type="submit" variant="primary" disabled={!phoneVerified}>
              Lưu STK
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Confirm refund completed */}
      <Modal open={confirmTarget !== null} onClose={() => setConfirmTarget(null)}>
        <div className="flex items-start gap-3.5 px-6 pt-5 pb-2">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#DDF1E6] text-[#0E6B47]">
            <Icon name="checkCircle" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              Xác nhận đã chuyển hoàn {formatMoney(confirmTarget?.amount ?? 0)}
            </h3>
            <p className="mt-1 text-xs text-ink-3">
              Yêu cầu {confirmTarget?.id} · Kiểm tra bất biến không vượt tổng tiền thực
              nhận (BR47).
            </p>
          </div>
        </div>

        <form onSubmit={handleConfirmRefund} noValidate>
          <div className="space-y-2 px-6 py-3">
            <label htmlFor="rf-tx" className="block text-[13px] font-semibold text-ink-2">
              Mã giao dịch hoàn tiền (duy nhất)
            </label>
            <input
              id="rf-tx"
              value={refundRef}
              onChange={(e) => {
                setRefundRef(e.target.value);
                if (refErr) setRefErr("");
              }}
              placeholder="VD: FT26349991102"
              className={`h-[42px] w-full rounded-[10px] border bg-white px-3 font-mono text-sm focus:border-court-600 focus:outline-none ${
                refErr ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
              }`}
            />
            {refErr && <p className="text-xs font-medium text-[#B0233F]">{refErr}</p>}
          </div>

          <div className="flex justify-end gap-2 px-6 pt-3 pb-5">
            <Button variant="ghost" onClick={() => setConfirmTarget(null)}>
              Đóng
            </Button>
            <Button type="submit" variant="primary">
              Xác nhận hoàn tất
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
