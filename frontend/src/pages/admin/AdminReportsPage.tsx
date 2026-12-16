import { useState } from "react";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/ToastProvider";
import {
  REPORT_COURT_EFFICIENCY,
  REPORT_REVENUE_SERIES,
} from "../../services/adminService";

export function AdminReportsPage() {
  const { toast } = useToast();
  const [fromDate, setFromDate] = useState("2026-12-09");
  const [toDate, setToDate] = useState("2026-12-15");

  const maxMil = 8.5;

  const handleExportCsv = () => {
    const header = "Ngay,Thuc_thu_trieu,Hoan_tien_trieu,Doanh_thu_rong_trieu";
    const lines = REPORT_REVENUE_SERIES.map((s) => {
      const net = (s.collected_mil - s.refunded_mil).toFixed(1);
      return `${s.date_label},${s.collected_mil},${s.refunded_mil},${net}`;
    });
    const csv = [header, ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bao-cao-doanh-thu_${fromDate}_${toDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast(
      "Đã xuất báo cáo CSV",
      `Khoảng ngày ${fromDate} → ${toDate} (${REPORT_REVENUE_SERIES.length} dòng).`
    );
  };

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
            Báo cáo doanh thu &amp; hiệu suất sân
          </h1>
          <p className="mt-1 text-sm text-ink-3">
            Số liệu thực thu, hoàn tiền và doanh thu ròng tính trực tiếp từ{" "}
            <span className="font-mono">payment_transactions</span> &amp;{" "}
            <span className="font-mono">refund_transactions</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-[34px] rounded-[6px] border border-line-2 bg-white px-2.5 text-[13px] focus:border-court-600 focus:outline-none"
          />
          <span className="text-ink-3">→</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-[34px] rounded-[6px] border border-line-2 bg-white px-2.5 text-[13px] focus:border-court-600 focus:outline-none"
          />
          <Button variant="secondary" size="sm" onClick={handleExportCsv}>
            <Icon name="download" size="sm" />
            Xuất CSV
          </Button>
        </div>
      </div>

      {/* 4 Financial KPIs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[14px] border border-line bg-white p-4">
          <div className="text-xs font-semibold text-ink-3">Tổng thực thu</div>
          <div className="font-display-num mt-1.5 text-[40px] leading-none font-semibold text-ink">
            41,7<small className="ml-1 text-base font-medium text-ink-3">tr đ</small>
          </div>
          <div className="mt-1.5 text-xs text-ink-3">398 lượt thanh toán hợp lệ</div>
        </div>

        <div className="rounded-[14px] border border-line bg-white p-4">
          <div className="text-xs font-semibold text-ink-3">Đã hoàn tiền</div>
          <div className="font-display-num mt-1.5 text-[40px] leading-none font-semibold text-[#B0233F]">
            2,2<small className="ml-1 text-base font-medium text-ink-3">tr đ</small>
          </div>
          <div className="mt-1.5 text-xs text-ink-3">
            14 yêu cầu · 100% đúng hạn 24h
          </div>
        </div>

        <div className="rounded-[14px] border border-line bg-white p-4">
          <div className="text-xs font-semibold text-ink-3">Doanh thu ròng</div>
          <div className="font-display-num mt-1.5 text-[40px] leading-none font-semibold text-court-700">
            39,5<small className="ml-1 text-base font-medium text-ink-3">tr đ</small>
          </div>
          <div className="mt-1.5 text-xs text-ink-3">+11,4% so với 7 ngày trước</div>
        </div>

        <div className="rounded-[14px] border border-line bg-white p-4">
          <div className="text-xs font-semibold text-ink-3">Dùng thực tế / Đặt</div>
          <div className="font-display-num mt-1.5 text-[40px] leading-none font-semibold text-ink">
            69,4<small className="ml-0.5 text-base font-medium text-ink-3">%</small>
          </div>
          <div className="mt-1.5 text-xs text-ink-3">
            Tỷ lệ đặt 74,0% · No-show 4,6%
          </div>
        </div>
      </div>

      {/* Charts split */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        {/* Revenue Bar Chart */}
        <div className="overflow-hidden rounded-[14px] border border-line bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
            <div className="flex items-center gap-2 text-[15px] font-semibold">
              <Icon name="chart" size="sm" />
              Doanh thu thu · ròng · hoàn (7 ngày)
            </div>
            <div className="flex flex-wrap gap-3.5 text-xs text-ink-3">
              <span className="inline-flex items-center gap-1.5">
                <i className="inline-block h-2.5 w-2.5 rounded-[2px] bg-court-200" />
                Thực thu
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="inline-block h-2.5 w-2.5 rounded-[2px] bg-court-700" />
                Ròng
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#B0233F]" />
                Hoàn tiền
              </span>
            </div>
          </div>

          <div className="overflow-x-auto p-5">
            <svg
              viewBox="0 0 640 220"
              role="img"
              aria-label="Biểu đồ doanh thu 7 ngày"
              className="h-auto w-full min-w-[460px]"
            >
              {[0, 2, 4, 6, 8].map((v) => {
                const y = 185 - (v / maxMil) * 155;
                return (
                  <g key={v}>
                    <line
                      x1="42"
                      y1={y}
                      x2="624"
                      y2={y}
                      stroke="#E3DFD3"
                      strokeDasharray={v ? "3 3" : undefined}
                    />
                    <text
                      x="34"
                      y={y + 4}
                      textAnchor="end"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="10"
                      fill="#66726D"
                    >
                      {v}tr
                    </text>
                  </g>
                );
              })}

              {REPORT_REVENUE_SERIES.map((s, idx) => {
                const x = 66 + idx * 79;
                const net = +(s.collected_mil - s.refunded_mil).toFixed(1);
                const hRev = (s.collected_mil / maxMil) * 155;
                const hNet = (net / maxMil) * 155;
                const hRef = (s.refunded_mil / maxMil) * 155;
                return (
                  <g
                    key={s.date_label}
                    data-tip={`${s.date_label}\nThu: ${s.collected_mil}tr · Ròng: ${net}tr · Hoàn: ${s.refunded_mil}tr`}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={185 - hRev}
                      width="16"
                      height={hRev}
                      rx="3"
                      fill="#B9DBCB"
                    />
                    <rect
                      x={x + 19}
                      y={185 - hNet}
                      width="16"
                      height={hNet}
                      rx="3"
                      fill="#0E5A45"
                    />
                    <rect
                      x={x + 38}
                      y={185 - hRef}
                      width="12"
                      height={hRef}
                      rx="3"
                      fill="#B0233F"
                    />
                    <text
                      x={x + 25}
                      y="206"
                      textAnchor="middle"
                      fontFamily="Be Vietnam Pro, sans-serif"
                      fontSize="11"
                      fontWeight="600"
                      fill="#34413C"
                    >
                      {s.date_label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Court efficiency */}
        <div className="overflow-hidden rounded-[14px] border border-line bg-white">
          <div className="flex items-center gap-2 border-b border-line px-5 py-3.5 text-[15px] font-semibold">
            <Icon name="court" size="sm" />
            Hiệu suất theo sân (Đặt vs. Thực dùng)
          </div>

          <div className="divide-y divide-line">
            {REPORT_COURT_EFFICIENCY.map((row) => (
              <div
                key={row.court_code}
                className="grid grid-cols-[44px_1fr_110px] items-center gap-3.5 px-5 py-3"
              >
                <span className="font-display text-[22px] font-bold text-ink">
                  {row.court_code}
                </span>
                <div className="space-y-1.5">
                  <div className="h-[7px] overflow-hidden rounded-full bg-paper-2">
                    <div
                      className="h-full rounded-full bg-court-200"
                      style={{ width: `${row.booked_pct}%` }}
                    />
                  </div>
                  <div className="h-[7px] overflow-hidden rounded-full bg-paper-2">
                    <div
                      className="h-full rounded-full bg-court-700"
                      style={{ width: `${row.used_pct}%` }}
                    />
                  </div>
                </div>
                <div className="text-right text-xs tabular-nums">
                  <b className="font-semibold text-ink">{row.used_pct}%</b>{" "}
                  <span className="text-ink-3">/ {row.booked_pct}%</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-[#FCFBF8] px-5 py-3 text-xs text-ink-3">
            <span>
              Dựa trên <span className="font-mono">check_in_at</span> &amp;{" "}
              <span className="font-mono">check_out_at</span>
            </span>
            <span>T7–CN cao điểm đạt 96%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
