import { useState, type FormEvent } from "react";
import {
  formatMoney,
  type CancelBookingPayload,
} from "../../services/bookingService";
import { Icon } from "../icons/Icons";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

interface CancelBookingModalProps {
  open: boolean;
  bookingCode: string;
  refundAmount: number;
  onClose: () => void;
  onConfirm: (payload: CancelBookingPayload) => void;
}

const BANKS = [
  "Techcombank",
  "Vietcombank",
  "MB Bank",
  "ACB",
  "BIDV",
  "VietinBank",
  "TPBank",
];

export function CancelBookingModal({
  open,
  bookingCode,
  refundAmount,
  onClose,
  onConfirm,
}: CancelBookingModalProps) {
  const [bankName, setBankName] = useState("Techcombank");
  const [accountNumber, setAccountNumber] = useState("1903 5512 8801");
  const [accountHolder, setAccountHolder] = useState("TRAN MINH ANH");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<{
    account_number?: string;
    account_holder?: string;
  }>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErr: { account_number?: string; account_holder?: string } = {};
    if (accountNumber.replace(/\s+/g, "").length < 6) {
      nextErr.account_number = "Nhập số tài khoản nhận hoàn hợp lệ.";
    }
    if (accountHolder.trim().length < 2) {
      nextErr.account_holder = "Nhập tên chủ tài khoản không dấu.";
    }
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    onConfirm({
      bank_name: bankName,
      account_number: accountNumber.trim(),
      account_holder: accountHolder.trim().toUpperCase(),
      reason: reason.trim() || undefined,
    });
  };

  return (
    <Modal open={open} onClose={onClose} size="2xl">
      <div className="flex items-start gap-3.5 px-6 pt-5 pb-2">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FBE6EA] text-[#B0233F]">
          <Icon name="refund" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">Hủy đơn {bookingCode}</h3>
          <p className="mt-1 text-xs text-ink-3">
            Hủy toàn bộ các lượt còn hiệu lực · hoàn{" "}
            <b className="text-ink">{formatMoney(refundAmount)}</b> (100% — BR19, BR60)
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-4 px-6 py-3">
          <div className="flex gap-2.5 rounded-[10px] border border-line bg-paper px-3.5 py-3 text-[13px] text-ink-2">
            <Icon name="clock" size="sm" className="mt-0.5" />
            <div>
              Tiền được hoàn trong <b className="text-ink">24 giờ</b> kể từ khi bạn
              gửi đủ thông tin tài khoản nhận bên dưới (BR32).
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rf-bank" className="block text-[13px] font-semibold text-ink-2">
              Ngân hàng nhận hoàn
            </label>
            <select
              id="rf-bank"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="h-[42px] w-full rounded-[10px] border border-line-2 bg-white px-3 text-sm focus:border-court-600 focus:outline-none"
            >
              {BANKS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="rf-acc" className="block text-[13px] font-semibold text-ink-2">
                Số tài khoản
              </label>
              <input
                id="rf-acc"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="VD: 1903 5512 8801"
                className={`h-[42px] w-full rounded-[10px] border bg-white px-3 font-mono text-sm focus:border-court-600 focus:outline-none ${
                  errors.account_number ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                }`}
              />
              {errors.account_number && (
                <p className="text-xs font-medium text-[#B0233F]">
                  {errors.account_number}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rf-holder" className="block text-[13px] font-semibold text-ink-2">
                Tên chủ tài khoản
              </label>
              <input
                id="rf-holder"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                placeholder="TRAN MINH ANH"
                className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm uppercase focus:border-court-600 focus:outline-none ${
                  errors.account_holder ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                }`}
              />
              {errors.account_holder && (
                <p className="text-xs font-medium text-[#B0233F]">
                  {errors.account_holder}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[13px]">
              <label htmlFor="rf-reason" className="font-semibold text-ink-2">
                Lý do hủy
              </label>
              <span className="text-xs text-ink-4">không bắt buộc</span>
            </div>
            <textarea
              id="rf-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Giúp sân hiểu vì sao bạn hủy"
              className="w-full rounded-[10px] border border-line-2 bg-white px-3 py-2.5 text-sm focus:border-court-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-6 pt-3 pb-5">
          <Button variant="ghost" onClick={onClose}>
            Giữ đơn
          </Button>
          <Button type="submit" variant="danger-solid">
            Xác nhận hủy &amp; hoàn tiền
          </Button>
        </div>
      </form>
    </Modal>
  );
}
