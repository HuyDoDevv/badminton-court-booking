import { useMemo, useState } from "react";
import { formatMoney, SYSTEM_SETTINGS } from "../../services/bookingService";
import { Icon } from "../icons/Icons";

interface VietQrCardProps {
  bookingCode: string;
  amount: number;
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex h-7 items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
        copied
          ? "border-court-200 bg-court-50 text-court-700"
          : "border-line-2 bg-white text-ink-2 hover:border-ink-3"
      }`}
    >
      <Icon name={copied ? "check" : "copy"} size="sm" />
      {copied ? "Đã chép" : "Chép"}
    </button>
  );
}

export function VietQrCard({ bookingCode, amount }: VietQrCardProps) {
  const qrCells = useMemo(() => {
    const n = 25;
    const cells: Array<{ x: number; y: number }> = [];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) continue;
        if (x > 9 && x < 15 && y > 9 && y < 15) continue;
        if (((x * 928371 + y * 123457 + x * y * 31) % 97) % 3 === 0) {
          cells.push({ x, y });
        }
      }
    }
    return cells;
  }, []);

  const cell = 7;
  const bank = SYSTEM_SETTINGS.bank;

  const finder = (gx: number, gy: number) => (
    <g key={`${gx}-${gy}`}>
      <rect x={gx * cell} y={gy * cell} width={7 * cell} height={7 * cell} fill="#0F1B17" />
      <rect
        x={(gx + 1) * cell}
        y={(gy + 1) * cell}
        width={5 * cell}
        height={5 * cell}
        fill="#FFFFFF"
      />
      <rect
        x={(gx + 2) * cell}
        y={(gy + 2) * cell}
        width={3 * cell}
        height={3 * cell}
        fill="#0F1B17"
      />
    </g>
  );

  return (
    <div className="rounded-[14px] border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-2.5 text-[15px] font-semibold">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-ink font-mono text-xs font-bold text-white">
            1
          </span>
          Chuyển khoản đến tài khoản của sân
        </div>
        <span className="text-xs text-ink-3">Quét mã hoặc chép từng dòng</span>
      </div>

      <div className="grid grid-cols-1 gap-6 p-5 md:grid-cols-[196px_1fr]">
        <div className="mx-auto w-[196px] md:mx-0">
          <div className="rounded-[10px] border border-line bg-white p-3">
            <svg viewBox={`0 0 ${25 * cell} ${25 * cell}`} className="w-full">
              {qrCells.map((c) => (
                <rect
                  key={`${c.x}-${c.y}`}
                  x={c.x * cell}
                  y={c.y * cell}
                  width={cell}
                  height={cell}
                  fill="#0F1B17"
                />
              ))}
              {finder(0, 0)}
              {finder(18, 0)}
              {finder(0, 18)}
              <rect
                x={10 * cell}
                y={10 * cell}
                width={5 * cell}
                height={5 * cell}
                rx="6"
                fill="#FFFFFF"
              />
              <g transform={`translate(${10.6 * cell},${10.6 * cell}) scale(${(3.8 * cell) / 32})`}>
                <rect width="32" height="32" rx="8" fill="#0E5A45" />
                <path
                  d="M9.2 9.5 16 22.8 22.8 9.5M8.6 9.5h14.8"
                  fill="none"
                  stroke="#F5F3EC"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <circle cx="16" cy="23.6" r="3.1" fill="#EAD7B4" />
              </g>
            </svg>
          </div>
          <div className="mt-2 flex flex-col gap-0.5 text-center text-[11px] text-ink-3">
            <span className="font-bold tracking-[0.04em] text-ink">VietQR</span>
            <span>Đã điền sẵn số tiền &amp; nội dung</span>
          </div>
        </div>

        <dl className="divide-y divide-dashed divide-line">
          <div className="grid grid-cols-[118px_1fr_auto] items-center gap-3 py-2.5">
            <dt className="text-[13px] text-ink-3">Ngân hàng</dt>
            <dd className="font-semibold">{bank.bank_name}</dd>
            <span />
          </div>
          <div className="grid grid-cols-[118px_1fr_auto] items-center gap-3 py-2.5">
            <dt className="text-[13px] text-ink-3">Số tài khoản</dt>
            <dd className="font-mono text-lg font-semibold">0123 456 789</dd>
            <CopyButton value={bank.account_number} />
          </div>
          <div className="grid grid-cols-[118px_1fr_auto] items-center gap-3 py-2.5">
            <dt className="text-[13px] text-ink-3">Chủ tài khoản</dt>
            <dd className="font-semibold">{bank.account_holder}</dd>
            <span />
          </div>
          <div className="grid grid-cols-[118px_1fr_auto] items-center gap-3 py-2.5">
            <dt className="text-[13px] text-ink-3">Số tiền</dt>
            <dd className="font-display-num text-[26px] leading-none font-semibold">
              {formatMoney(amount)}
            </dd>
            <CopyButton value={String(amount)} />
          </div>
          <div className="-mx-3 mt-1 grid grid-cols-[118px_1fr_auto] items-center gap-3 rounded-lg border-t-0 bg-cork-100 px-3 py-2.5">
            <dt className="text-[13px] font-semibold text-cork-700">Nội dung CK</dt>
            <dd>
              <div className="font-mono text-[17px] font-semibold text-ink">
                {bookingCode}
              </div>
              <div className="text-xs text-cork-700">
                Bắt buộc, để nhân viên tìm đúng đơn của bạn
              </div>
            </dd>
            <CopyButton value={bookingCode} />
          </div>
        </dl>
      </div>
    </div>
  );
}
