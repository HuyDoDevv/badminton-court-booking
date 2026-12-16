import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/ToastProvider";
import { formatMoney } from "../../services/bookingService";
import {
  INITIAL_VERIFY_QUEUE,
  type PaymentVerifyQueueItem,
} from "../../services/staffService";

type VerifyOutcome = "exact" | "short" | "over" | "late";

const OUTCOMES: Array<{
  value: VerifyOutcome;
  title: string;
  desc: string;
}> = [
  {
    value: "exact",
    title: "Đủ tiền hợp lệ",
    desc: "Tự động chuyển đơn sang Đã xác nhận (CONFIRMED).",
  },
  {
    value: "short",
    title: "Thiếu tiền / Chưa thấy giao dịch",
    desc: "Mở đối soát, cho khách bổ sung 30p (chặn trần giờ bắt đầu sân — BR43, BR59).",
  },
  {
    value: "over",
    title: "Thừa tiền",
    desc: "Xác nhận đơn và tự tạo yêu cầu hoàn phần chênh lệch (BR37).",
  },
  {
    value: "late",
    title: "Chuyển sau khi đơn đã hết hạn / hủy",
    desc: "Không khôi phục đơn, tạo yêu cầu hoàn 100% số tiền nhận (BR42).",
  },
];

export function StaffPaymentVerifyPage() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [queue, setQueue] = useState<PaymentVerifyQueueItem[]>(INITIAL_VERIFY_QUEUE);
  const codeParam = searchParams.get("code");

  const current = useMemo(() => {
    if (queue.length === 0) return null;
    return queue.find((item) => item.code === codeParam) ?? queue[0];
  }, [queue, codeParam]);

  const [outcome, setOutcome] = useState<VerifyOutcome>("exact");
  const [bankRef, setBankRef] = useState(current?.bank_reference ?? "");
  const [receivedAmount, setReceivedAmount] = useState(
    String(current?.expected_amount ?? "")
  );
  const [note, setNote] = useState("");
  const [refError, setRefError] = useState("");

  useEffect(() => {
    if (!current) return;
    setOutcome("exact");
    setBankRef(current.bank_reference);
    setReceivedAmount(String(current.expected_amount));
    setNote("");
    setRefError("");
  }, [current?.code]);

  const parsedAmount = Number(receivedAmount.replace(/[^\d]/g, "")) || 0;
  const surplus = current ? Math.max(0, parsedAmount - current.expected_amount) : 0;

  const handleSelectItem = (code: string) => {
    setSearchParams({ code }, { replace: true });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!current) return;

    if (outcome !== "short" && !bankRef.trim()) {
      setRefError("Nhập mã giao dịch ngân hàng (duy nhất) để ghi sổ.");
      return;
    }
    setRefError("");

    const msgMap: Record<VerifyOutcome, string> = {
      exact: `Đơn ${current.code} đã chuyển sang CONFIRMED và gửi thông báo cho khách.`,
      short: `Đã mở đối soát WAITING_TOPUP cho ${current.code}, hạn bổ sung chặn trần giờ sân ${current.earliest_start}.`,
      over: `Đã xác nhận ${current.code} và tạo yêu cầu hoàn phần thừa ${formatMoney(surplus)} (hạn 24h).`,
      late: `Đã ghi nhận chuyển muộn cho ${current.code} và tạo yêu cầu hoàn 100% (${formatMoney(parsedAmount)}).`,
    };

    toast("Đã lưu kết quả đối chiếu", msgMap[outcome]);
    const remaining = queue.filter((item) => item.code !== current.code);
    setQueue(remaining);
    if (remaining.length > 0) {
      setSearchParams({ code: remaining[0].code }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const overdueCount = queue.filter((q) => q.urgency_flag === "start").length;

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
            Xác minh &amp; đối soát thanh toán
          </h1>
          <p className="mt-1 text-sm text-ink-3">
            Ưu tiên đơn sắp đến giờ sân và đơn chờ quá 30 phút · gộp xác minh đủ tiền và
            đối soát ngoại lệ trong cùng một biểu mẫu.
          </p>
        </div>
        {overdueCount > 0 && (
          <span className="inline-flex h-7 items-center gap-1.5 rounded bg-[#FBE6EA] px-2.5 text-xs font-semibold text-[#B0233F]">
            <Icon name="alert" size="sm" />
            {overdueCount} đơn quá hạn 30 phút
          </span>
        )}
      </div>

      {!current ? (
        <div className="rounded-[14px] border border-line bg-white px-6 py-14 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-court-100 text-court-700">
            <Icon name="checkCircle" size="lg" />
          </div>
          <h2 className="mt-3 text-lg font-semibold text-ink">
            Hàng đợi xác minh đã trống
          </h2>
          <p className="mt-1 text-sm text-ink-3">
            Tất cả đơn chuyển khoản đã được đối chiếu xong.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[330px_minmax(0,1fr)]">
          {/* Left queue */}
          <div className="overflow-hidden rounded-[14px] border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
              <span className="text-[15px] font-semibold">
                Hàng đợi ({queue.length})
              </span>
              <span className="text-xs text-ink-3">Gần giờ sân ↑</span>
            </div>
            <div className="divide-y divide-line">
              {queue.map((item) => {
                const isOn = item.code === current.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleSelectItem(item.code)}
                    className={`relative block w-full px-4 py-3.5 text-left transition-colors cursor-pointer ${
                      isOn ? "bg-court-50" : "bg-white hover:bg-[#FBFAF6]"
                    }`}
                  >
                    {isOn && (
                      <span className="absolute top-0 bottom-0 left-0 w-[3px] bg-court-700" />
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-ink">
                        {item.code}
                      </span>
                      <span className="text-sm font-semibold tabular-nums text-ink">
                        {formatMoney(item.expected_amount)}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-ink-3">
                      {item.customer_name} · {item.courts_label} · giờ sân{" "}
                      <b className="text-ink">{item.earliest_start}</b>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      {item.urgency_flag === "start" ? (
                        <span className="rounded bg-[#FBE6EA] px-1.5 py-0.5 text-[11px] font-semibold text-[#B0233F]">
                          Quá 30p · sắp đến giờ
                        </span>
                      ) : item.urgency_flag === "sla" ? (
                        <span className="rounded bg-[#FBEFD5] px-1.5 py-0.5 text-[11px] font-semibold text-[#94600B]">
                          Chờ {item.waited_minutes}p
                        </span>
                      ) : (
                        <span className="rounded bg-paper-2 px-1.5 py-0.5 text-[11px] font-semibold text-ink-2">
                          Chờ {item.waited_minutes}p
                        </span>
                      )}
                      <span className="text-[11px] text-ink-4 tabular-nums">
                        Gửi {item.submitted_at}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right workspace: Receipt + Verify/Reconcile Form */}
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            {/* Private receipt evidence */}
            <div className="rounded-[14px] border border-line bg-white">
              <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                <div className="flex items-center gap-2 text-[15px] font-semibold">
                  <Icon name="image" size="sm" />
                  Biên lai khách gửi
                </div>
                <span className="rounded border border-line-2 px-2 py-0.5 text-[11px] font-semibold text-ink-3">
                  Tệp riêng tư
                </span>
              </div>

              <div className="space-y-3.5 p-5">
                <div className="rounded-[10px] border border-line bg-[#141D1A] p-4">
                  <div className="rounded-[10px] bg-white p-4.5 text-[12.5px] text-ink shadow-[0_12px_28px_rgba(0,0,0,0.35)]">
                    <div className="flex items-center justify-between border-b border-dashed border-line-2 pb-3">
                      <b className="text-court-800">Vietcombank Digibank</b>
                      <span className="rounded bg-court-100 px-2 py-0.5 text-[11px] font-semibold text-court-800">
                        Thành công
                      </span>
                    </div>
                    <div className="font-display-num mt-3 text-[36px] leading-none font-bold text-court-700">
                      {formatMoney(current.expected_amount)}
                    </div>
                    <div className="mt-1 text-xs text-ink-3">
                      15/12/2026 · {current.submitted_at}:18
                    </div>
                    <dl className="mt-3 divide-y divide-[#F1EFE8] text-xs">
                      <div className="flex justify-between gap-3 py-1.5">
                        <span className="text-ink-3">Người nhận</span>
                        <b>SAN CAU LONG DEMO</b>
                      </div>
                      <div className="flex justify-between gap-3 py-1.5">
                        <span className="text-ink-3">Số tài khoản</span>
                        <b className="font-mono">0123456789</b>
                      </div>
                      <div className="flex justify-between gap-3 py-1.5">
                        <span className="text-ink-3">Mã giao dịch</span>
                        <b className="font-mono">{current.bank_reference}</b>
                      </div>
                      <div className="flex justify-between gap-3 py-1.5">
                        <span className="text-ink-3">Nội dung</span>
                        <b className="font-mono">{current.code}</b>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="space-y-2 rounded-[10px] border border-line bg-paper p-3.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-ink-3">Khách hàng</span>
                    <b className="text-ink">
                      {current.customer_name} · {current.contact_phone}
                    </b>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-ink-3">Lượt đặt</span>
                    <b className="text-ink">
                      {current.courts_label} · bắt đầu {current.earliest_start}
                    </b>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-ink-3">Số tiền cần thu</span>
                    <b className="tabular-nums text-court-800">
                      {formatMoney(current.expected_amount)}
                    </b>
                  </div>
                </div>
              </div>
            </div>

            {/* Unified Verify + Reconcile Form */}
            <div className="rounded-[14px] border border-line bg-white">
              <div className="flex items-center gap-2 border-b border-line px-5 py-3.5 text-[15px] font-semibold">
                <Icon name="shield" size="sm" />
                Kết quả đối chiếu app ngân hàng
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5">
                <div className="space-y-2">
                  {OUTCOMES.map((opt) => {
                    const checked = outcome === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`flex cursor-pointer items-start gap-3 rounded-[10px] border px-3.5 py-3 transition-colors ${
                          checked
                            ? "border-court-700 bg-court-50 shadow-[inset_0_0_0_1px_#0E5A45]"
                            : "border-line-2 bg-white hover:border-ink-4"
                        }`}
                      >
                        <input
                          type="radio"
                          name="verify-outcome"
                          value={opt.value}
                          checked={checked}
                          onChange={() => setOutcome(opt.value)}
                          className="mt-1 accent-court-700"
                        />
                        <div>
                          <div className="text-sm font-semibold text-ink">
                            {opt.title}
                          </div>
                          <div className="mt-0.5 text-xs text-ink-3">{opt.desc}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="pv-ref"
                      className="block text-[13px] font-semibold text-ink-2"
                    >
                      Mã GD ngân hàng
                    </label>
                    <input
                      id="pv-ref"
                      value={bankRef}
                      onChange={(e) => {
                        setBankRef(e.target.value);
                        if (refError) setRefError("");
                      }}
                      className={`h-[42px] w-full rounded-[10px] border bg-white px-3 font-mono text-sm focus:border-court-600 focus:outline-none ${
                        refError ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                      }`}
                    />
                    {refError && (
                      <p className="text-xs font-medium text-[#B0233F]">{refError}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="pv-amt"
                      className="block text-[13px] font-semibold text-ink-2"
                    >
                      Số tiền thực nhận (VNĐ)
                    </label>
                    <input
                      id="pv-amt"
                      value={receivedAmount}
                      onChange={(e) => setReceivedAmount(e.target.value)}
                      className="h-[42px] w-full rounded-[10px] border border-line-2 bg-white px-3 text-sm tabular-nums focus:border-court-600 focus:outline-none"
                    />
                  </div>
                </div>

                {outcome === "short" && (
                  <div className="flex gap-2.5 rounded-[10px] border border-[#EDCB85] bg-[#FBEFD5] px-3.5 py-2.5 text-xs leading-relaxed text-[#5C3D06]">
                    <Icon name="timer" size="sm" className="mt-0.5 shrink-0" />
                    <div>
                      Hạn bổ sung tự động tính:{" "}
                      <b>MIN(now + 30p, giờ bắt đầu {current.earliest_start})</b>. Quá
                      hạn vẫn thiếu → chốt đối soát và hoàn phần đã nhận (BR43, BR59).
                    </div>
                  </div>
                )}

                {outcome === "over" && (
                  <div className="flex gap-2.5 rounded-[10px] border border-court-100 bg-court-50 px-3.5 py-2.5 text-xs leading-relaxed text-court-900">
                    <Icon name="refund" size="sm" className="mt-0.5 shrink-0" />
                    <div>
                      Đơn chuyển sang <b>CONFIRMED</b> và tự tạo yêu cầu hoàn phần thừa{" "}
                      <b>{formatMoney(surplus)}</b> trong 24 giờ (BR37).
                    </div>
                  </div>
                )}

                {outcome === "late" && (
                  <div className="flex gap-2.5 rounded-[10px] border border-[#F0AEBB] bg-[#FBE6EA] px-3.5 py-2.5 text-xs leading-relaxed text-[#6E1426]">
                    <Icon name="alert" size="sm" className="mt-0.5 shrink-0" />
                    <div>
                      Đơn không được khôi phục tự động. Yêu cầu hoàn 100% số tiền thực
                      nhận ({formatMoney(parsedAmount)}) sẽ chuyển sang mục Hoàn tiền
                      (BR42).
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[13px]">
                    <label htmlFor="pv-note" className="font-semibold text-ink-2">
                      Ghi chú đối soát
                    </label>
                    <span className="text-xs text-ink-4">lưu lịch sử</span>
                  </div>
                  <input
                    id="pv-note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="VD: Đã khớp sao kê VCB lúc 14:21"
                    className="h-[42px] w-full rounded-[10px] border border-line-2 bg-white px-3 text-sm focus:border-court-600 focus:outline-none"
                  />
                </div>

                <Button type="submit" variant="primary" size="lg" block>
                  <Icon name="check" size="sm" />
                  Xác nhận kết quả đối chiếu
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
