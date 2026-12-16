import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { BookingSideTicket } from "../../components/booking/BookingSideTicket";
import { CancelBookingModal } from "../../components/booking/CancelBookingModal";
import { VietQrCard } from "../../components/booking/VietQrCard";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useToast } from "../../components/ui/ToastProvider";
import {
  cancelCustomerBooking,
  formatDuration,
  formatHM,
  formatMoney,
  getCustomerBookingByCode,
  getCustomerBookings,
  pad2,
  SYSTEM_SETTINGS,
  type CancelBookingPayload,
} from "../../services/bookingService";
import type { BookingStatus } from "../../types/domain";

const DEMO_STATES: Array<{ status: BookingStatus; label: string }> = [
  { status: "PENDING_PAYMENT", label: "Chờ thanh toán" },
  { status: "PENDING_VERIFICATION", label: "Chờ xác minh" },
  { status: "CONFIRMED", label: "Đã xác nhận" },
];

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();

  const booking = useMemo(
    () => (id ? getCustomerBookingByCode(id) : undefined) ?? getCustomerBookings()[0],
    [id]
  );

  const queryStatus = searchParams.get("s") as BookingStatus | null;
  const [status, setStatus] = useState<BookingStatus>(queryStatus ?? booking.status);

  useEffect(() => {
    setStatus(queryStatus ?? booking.status);
  }, [queryStatus, booking.status]);

  // 15-minute hold countdown
  const holdEndMs = useMemo(
    () => Date.now() + (SYSTEM_SETTINGS.hold_duration_minutes * 60 - 72) * 1000,
    [booking.code]
  );
  const [remainingSec, setRemainingSec] = useState(() =>
    Math.max(0, Math.floor((holdEndMs - Date.now()) / 1000))
  );

  useEffect(() => {
    if (status !== "PENDING_PAYMENT") return;
    const timer = window.setInterval(() => {
      setRemainingSec(Math.max(0, Math.floor((holdEndMs - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status, holdEndMs]);

  // Payment submission form
  const fileRef = useRef<HTMLInputElement>(null);
  const [bankRef, setBankRef] = useState("");
  const [paidAmount, setPaidAmount] = useState(
    booking.total_amount.toLocaleString("vi-VN").replace(/,/g, ".")
  );
  const [receiptFile, setReceiptFile] = useState<{ name: string; sizeKb: number } | null>(
    null
  );
  const [refError, setRefError] = useState("");
  const [fileError, setFileError] = useState("");
  const [submittedRef, setSubmittedRef] = useState("FT26349817342");

  // Modals
  const [unpaidCancelOpen, setUnpaidCancelOpen] = useState(false);
  const [unpaidAck, setUnpaidAck] = useState(false);
  const [confirmedCancelOpen, setConfirmedCancelOpen] = useState(false);

  const switchDemoState = (next: BookingStatus) => {
    setStatus(next);
    setSearchParams({ s: next }, { replace: true });
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED_MIME.includes(file.type)) {
      setFileError("Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setFileError("Dung lượng ảnh biên lai tối đa 5 MB.");
      return;
    }
    setFileError("");
    setReceiptFile({ name: file.name, sizeKb: Math.max(1, Math.round(file.size / 1024)) });
  };

  const handlePaymentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!bankRef.trim()) {
      setRefError("Nhập mã giao dịch để nhân viên đối chiếu.");
      return;
    }
    setRefError("");
    setSubmittedRef(bankRef.trim());
    toast(
      "Đã gửi thông tin chuyển khoản",
      "Nhân viên sẽ xác minh trong mục tiêu 30 phút (giờ hỗ trợ 05:00–23:00)."
    );
    switchDemoState("PENDING_VERIFICATION");
  };

  const handleCancelUnpaid = () => {
    setUnpaidCancelOpen(false);
    setUnpaidAck(false);
    setStatus("CANCELLED");
    toast(`Đã hủy đơn ${booking.code}`, "Các khung giờ đã được mở lại ngay lập tức.");
  };

  const handleCancelConfirmed = (payload: CancelBookingPayload) => {
    cancelCustomerBooking(booking.code, payload);
    setConfirmedCancelOpen(false);
    setStatus("CANCELLED");
    toast(
      `Đã hủy đơn ${booking.code}`,
      `Yêu cầu hoàn ${formatMoney(booking.total_amount)} về ${payload.bank_name} (hạn 24 giờ).`
    );
  };

  const stepIndex =
    status === "PENDING_PAYMENT"
      ? 1
      : status === "PENDING_VERIFICATION"
        ? 2
        : 3;

  const holdPct = Math.min(
    100,
    (remainingSec / (SYSTEM_SETTINGS.hold_duration_minutes * 60)) * 100
  );
  const isUrgent = remainingSec < 180;
  const leadMinutesDemo = 4 * 60 + 40;

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-7">
      <Link
        to="/my-bookings"
        className="mb-2.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-3 hover:text-ink"
      >
        <Icon name="arrowL" size="sm" />
        Đơn của tôi
      </Link>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <h1 className="flex flex-wrap items-center gap-3 text-[26px] font-bold tracking-[-0.02em] sm:text-[28px]">
          <span>Đơn</span>
          <span className="font-mono text-[22px] font-semibold sm:text-2xl">
            {booking.code}
          </span>
          <StatusBadge
            status={status}
            pulse={status === "PENDING_PAYMENT" || status === "IN_USE"}
          />
        </h1>

        <div className="inline-flex flex-wrap items-center gap-2 rounded-[10px] border border-dashed border-line-2 bg-white/60 px-3 py-1.5 text-xs text-ink-3">
          <span>Xem trạng thái:</span>
          <div className="inline-flex gap-1">
            {DEMO_STATES.map((item) => (
              <button
                key={item.status}
                type="button"
                onClick={() => switchDemoState(item.status)}
                className={`h-[26px] rounded-[7px] px-2.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                  status === item.status
                    ? "bg-white text-ink shadow-xs ring-1 ring-ink/6"
                    : "text-ink-3 hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4-step stepper */}
      <div className="mb-6 flex items-center overflow-x-auto pb-1">
        {[
          { n: 1, label: "Giữ chỗ" },
          { n: 2, label: "Chuyển khoản" },
          { n: 3, label: "Xác minh" },
          { n: 4, label: "Nhận sân" },
        ].map((st, idx) => {
          const done = st.n <= stepIndex;
          const nowStep = st.n === stepIndex + 1;
          return (
            <div key={st.n} className="flex flex-1 items-center last:flex-none">
              <div
                className={`flex items-center gap-2 text-[13px] font-semibold whitespace-nowrap ${
                  done ? "text-ink-2" : nowStep ? "text-ink" : "text-ink-4"
                }`}
              >
                <span
                  className={`grid h-6 w-6 place-items-center rounded-full border-[1.5px] font-mono text-[11px] ${
                    done
                      ? "border-court-700 bg-court-700 text-white"
                      : nowStep
                        ? "border-ink bg-white text-ink shadow-[0_0_0_4px_rgba(15,27,23,0.07)]"
                        : "border-line-2 bg-white text-ink-4"
                  }`}
                >
                  {done ? <Icon name="check" size="sm" /> : st.n}
                </span>
                <span>{st.label}</span>
              </div>
              {idx < 3 && (
                <div
                  className={`mx-3 h-[1.5px] min-w-[20px] flex-1 ${
                    st.n <= stepIndex ? "bg-court-700" : "bg-line-2"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          {status === "PENDING_PAYMENT" && (
            <>
              {/* Hold countdown */}
              <div className="relative grid grid-cols-1 items-center gap-4 overflow-hidden rounded-[14px] bg-ink px-5 py-4.5 text-paper sm:grid-cols-[auto_1fr_auto]">
                <div>
                  <div className="text-[11px] font-semibold tracking-[0.14em] text-paper/55 uppercase">
                    Giữ chỗ còn
                  </div>
                  <div
                    className={`font-display-num text-[56px] leading-[0.88] font-semibold sm:text-[64px] ${
                      isUrgent ? "text-[#F7B4C1]" : "text-paper"
                    }`}
                  >
                    {pad2(Math.floor(remainingSec / 60))}:{pad2(remainingSec % 60)}
                  </div>
                </div>

                <p className="max-w-[420px] text-[13.5px] leading-relaxed text-paper/82">
                  Chuyển khoản <b className="text-white">{formatMoney(booking.total_amount)}</b>{" "}
                  với đúng nội dung <b className="font-mono text-white">{booking.code}</b>, rồi
                  gửi mã giao dịch bên dưới. Sau khi gửi, đồng hồ dừng và sân được giữ đến khi
                  nhân viên xác minh.
                </p>

                <div className="text-left text-xs text-paper/55 sm:text-right">
                  Hết hạn lúc
                  <div className="font-display-num text-[22px] font-semibold text-white">
                    {formatHM(new Date(holdEndMs))}
                  </div>
                </div>

                <div
                  className={`absolute bottom-0 left-0 h-[3px] transition-[width] duration-1000 linear ${
                    isUrgent ? "bg-[#F59AAC]" : "bg-[#7FD8AE]"
                  }`}
                  style={{ width: `${holdPct}%` }}
                />
              </div>

              <VietQrCard bookingCode={booking.code} amount={booking.total_amount} />

              {/* Payment submission form */}
              <div className="rounded-[14px] border border-line bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
                  <div className="flex items-center gap-2.5 text-[15px] font-semibold">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-ink font-mono text-xs font-bold text-white">
                      2
                    </span>
                    Gửi thông tin giao dịch
                  </div>
                  <span className="text-xs text-ink-3">Gửi xong mới dừng đồng hồ</span>
                </div>

                <form onSubmit={handlePaymentSubmit} noValidate className="space-y-4 p-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="pay-ref" className="block text-[13px] font-semibold text-ink-2">
                        Mã giao dịch ngân hàng
                      </label>
                      <input
                        id="pay-ref"
                        value={bankRef}
                        onChange={(e) => {
                          setBankRef(e.target.value);
                          if (refError) setRefError("");
                        }}
                        placeholder="VD: FT26349817342"
                        className={`h-[42px] w-full rounded-[10px] border bg-white px-3 font-mono text-sm focus:border-court-600 focus:outline-none ${
                          refError ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                        }`}
                      />
                      {refError ? (
                        <p className="flex items-center gap-1.5 text-xs font-medium text-[#B0233F]">
                          <Icon name="alert" size="sm" />
                          {refError}
                        </p>
                      ) : (
                        <p className="text-xs text-ink-3">
                          Trong mục &ldquo;Chi tiết giao dịch&rdquo; của app ngân hàng.
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="pay-amt" className="block text-[13px] font-semibold text-ink-2">
                        Số tiền đã chuyển
                      </label>
                      <div className="relative flex items-center">
                        <input
                          id="pay-amt"
                          value={paidAmount}
                          onChange={(e) => setPaidAmount(e.target.value)}
                          className="h-[42px] w-full rounded-[10px] border border-line-2 bg-white pr-12 pl-3 text-sm tabular-nums focus:border-court-600 focus:outline-none"
                        />
                        <span className="pointer-events-none absolute right-3 text-xs font-semibold text-ink-3">
                          VNĐ
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleFileChange(e.target.files?.[0])}
                    />
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="flex w-full items-center gap-3.5 rounded-[10px] border-[1.5px] border-dashed border-line-2 bg-[#FCFBF8] p-4 text-left transition-colors hover:border-court-600 hover:bg-court-50 cursor-pointer"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink-2">
                        <Icon name="image" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-ink">
                          {receiptFile ? (
                            <>
                              {receiptFile.name}{" "}
                              <span className="font-normal text-ink-3">
                                · {receiptFile.sizeKb} KB
                              </span>
                            </>
                          ) : (
                            <>
                              Ảnh chụp biên lai{" "}
                              <span className="font-normal text-ink-4">
                                · giúp xác minh nhanh hơn
                              </span>
                            </>
                          )}
                        </div>
                        <div className="text-xs text-ink-3">
                          JPG, PNG hoặc WEBP · tối đa 5 MB · lưu riêng tư, chỉ nhân viên xem được
                        </div>
                      </div>
                      <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[6px] border border-line-2 bg-white px-3 text-xs font-semibold text-ink">
                        <Icon name="upload" size="sm" />
                        {receiptFile ? "Đổi ảnh" : "Chọn ảnh"}
                      </span>
                    </button>
                    {fileError && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B0233F]">
                        <Icon name="alert" size="sm" />
                        {fileError}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setUnpaidCancelOpen(true)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B0233F] hover:underline cursor-pointer"
                    >
                      <Icon name="xCircle" size="sm" />
                      Tôi chưa chuyển tiền, hủy đơn
                    </button>
                    <Button type="submit" variant="primary" size="lg">
                      Gửi để xác minh
                      <Icon name="arrowR" size="sm" />
                    </Button>
                  </div>
                </form>
              </div>
            </>
          )}

          {status === "PENDING_VERIFICATION" && (
            <>
              <div className="overflow-hidden rounded-[14px] border border-line bg-white">
                <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-[56px_1fr]">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#FCE6D6] text-[#A4460F]">
                    <Icon name="shield" size="lg" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <StatusBadge status="PENDING_VERIFICATION" />
                      <span className="text-xs text-ink-3">
                        Mã GD <span className="font-mono font-semibold text-ink">{submittedRef}</span>
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-2xl font-bold tracking-[-0.02em]">
                      Đã nhận thông tin, đang đối chiếu với sao kê
                    </h2>
                    <p className="mt-1.5 max-w-[560px] text-sm leading-relaxed text-ink-3">
                      Sân vẫn được giữ cho bạn trong lúc chờ. Khi số tiền khớp, đơn tự
                      chuyển sang <b className="text-ink">Đã xác nhận</b> và gửi thông báo
                      trên website.
                    </p>

                    <div className="mt-4 grid grid-cols-1 overflow-hidden rounded-[10px] border border-line sm:grid-cols-3">
                      <div className="border-b border-line p-3 sm:border-r sm:border-b-0">
                        <div className="text-[11px] font-semibold tracking-[0.04em] text-ink-3 uppercase">
                          Mục tiêu xác minh
                        </div>
                        <div className="font-display-num mt-0.5 text-2xl font-semibold">
                          ≤ 30 phút
                        </div>
                      </div>
                      <div className="border-b border-line p-3 sm:border-r sm:border-b-0">
                        <div className="text-[11px] font-semibold tracking-[0.04em] text-ink-3 uppercase">
                          Đã chờ
                        </div>
                        <div className="font-display-num mt-0.5 text-2xl font-semibold">
                          3 phút
                        </div>
                      </div>
                      <div className="p-3">
                        <div className="text-[11px] font-semibold tracking-[0.04em] text-ink-3 uppercase">
                          Giờ hỗ trợ (BR49)
                        </div>
                        <div className="font-display-num mt-0.5 text-2xl font-semibold">
                          05:00 – 23:00
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2 border-t border-line bg-[#FCFBF8] px-5 py-3 text-xs text-ink-3">
                  <Icon name="info" size="sm" className="mt-0.5 shrink-0" />
                  <span>
                    Nếu chuyển thiếu, bạn có 30 phút để bổ sung (chặn trần bởi giờ bắt đầu
                    sân — BR59). Gửi sai mã giao dịch? Liên hệ quầy 0283 896 1985.
                  </span>
                </div>
              </div>

              <div className="rounded-[14px] border border-line bg-white">
                <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                  <div className="flex items-center gap-2 text-[15px] font-semibold">
                    <Icon name="receipt" size="sm" />
                    Thông tin bạn đã gửi
                  </div>
                  <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-semibold text-ink-2">
                    Lần 1
                  </span>
                </div>
                <dl className="divide-y divide-dashed divide-line px-5 py-2 text-sm">
                  <div className="grid grid-cols-[130px_1fr] py-2.5">
                    <dt className="text-ink-3">Mã giao dịch</dt>
                    <dd className="font-mono font-semibold">{submittedRef}</dd>
                  </div>
                  <div className="grid grid-cols-[130px_1fr] py-2.5">
                    <dt className="text-ink-3">Số tiền</dt>
                    <dd className="font-semibold">{formatMoney(booking.total_amount)}</dd>
                  </div>
                  <div className="grid grid-cols-[130px_1fr] py-2.5">
                    <dt className="text-ink-3">Biên lai</dt>
                    <dd className="flex items-center gap-1.5 font-medium">
                      <Icon name="image" size="sm" className="text-ink-3" />
                      {receiptFile ? receiptFile.name : "bien-lai-vcb.jpg"}
                      <span className="text-xs text-ink-4">
                        · {receiptFile ? receiptFile.sizeKb : 412} KB
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
            </>
          )}

          {status !== "PENDING_PAYMENT" && status !== "PENDING_VERIFICATION" && (
            <>
              <div className="overflow-hidden rounded-[14px] border border-line bg-white">
                <div className="flex flex-wrap items-end justify-between gap-4 px-5 py-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <StatusBadge status={status} />
                      <span className="text-xs text-ink-3">
                        {status === "CONFIRMED"
                          ? "Đã đối chiếu sao kê hợp lệ"
                          : booking.refund_note ?? "Thông tin đơn đặt sân"}
                      </span>
                    </div>
                    <div className="font-display mt-3.5 text-[46px] leading-[0.9] font-semibold uppercase sm:text-[54px]">
                      {booking.weekday_label}
                      <br />
                      {booking.booking_date.replace(/\//g, " · ")}
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <div className="text-xs text-ink-3">Có mặt trước</div>
                    <div className="font-display-num text-[42px] leading-none font-semibold">
                      {booking.items[0]?.start_time ?? "06:00"}
                    </div>
                  </div>
                </div>

                <div>
                  {booking.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-[52px_1fr_auto] items-center gap-3 border-t border-line px-5 py-3 sm:grid-cols-[52px_1fr_auto_auto]"
                    >
                      <span className="font-display text-2xl font-bold">
                        {item.court_code}
                      </span>
                      <span className="font-display-num text-xl font-semibold">
                        {item.start_time} – {item.end_time}
                      </span>
                      <div className="hidden sm:block">
                        <StatusBadge status={status} />
                      </div>
                      <span className="font-semibold tabular-nums">
                        {formatMoney(item.unit_price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {status === "CONFIRMED" && (
                <div className="flex flex-col items-start justify-between gap-4 rounded-[14px] border border-line bg-white px-5 py-4.5 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-[15px] font-semibold">Hủy toàn bộ đơn</h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-3">
                      Còn <b className="text-ink">{formatDuration(leadMinutesDemo)}</b> đến
                      lượt sớm nhất. Được hủy và hoàn 100% trước mốc 120 phút (BR19, BR60).
                      Không tự hủy lẻ từng lượt.
                    </p>
                  </div>
                  <Button
                    variant="danger"
                    onClick={() => setConfirmedCancelOpen(true)}
                  >
                    Hủy đơn &amp; hoàn tiền
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        <BookingSideTicket booking={booking} />
      </div>

      {/* BR39: Cancel unpaid booking modal */}
      <Modal open={unpaidCancelOpen} onClose={() => setUnpaidCancelOpen(false)}>
        <div className="flex items-start gap-3.5 px-6 pt-5 pb-2">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FBE6EA] text-[#B0233F]">
            <Icon name="xCircle" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Hủy đơn chưa thanh toán?</h3>
            <p className="mt-1 text-xs text-ink-3">
              Sân được mở lại cho người khác ngay lập tức, không phát sinh hoàn tiền (BR39).
            </p>
          </div>
        </div>
        <div className="px-6 py-3">
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-ink-2">
            <input
              type="checkbox"
              checked={unpaidAck}
              onChange={(e) => setUnpaidAck(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-court-700"
            />
            <span>
              Tôi xác nhận <b className="text-ink">chưa chuyển tiền</b> cho đơn này. Nếu đã
              chuyển, hãy gửi mã giao dịch thay vì hủy.
            </span>
          </label>
        </div>
        <div className="flex justify-end gap-2 px-6 pt-3 pb-5">
          <Button variant="ghost" onClick={() => setUnpaidCancelOpen(false)}>
            Giữ đơn
          </Button>
          <Button
            variant="danger-solid"
            disabled={!unpaidAck}
            onClick={handleCancelUnpaid}
          >
            Hủy đơn
          </Button>
        </div>
      </Modal>

      <CancelBookingModal
        open={confirmedCancelOpen}
        bookingCode={booking.code}
        refundAmount={booking.total_amount}
        onClose={() => setConfirmedCancelOpen(false)}
        onConfirm={handleCancelConfirmed}
      />
    </div>
  );
}
