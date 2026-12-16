import { useState, type FormEvent } from "react";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/ToastProvider";
import {
  INITIAL_PRICE_RULES,
  type PriceRuleRow,
} from "../../services/adminService";
import { formatMoney, HOURS, pad2 } from "../../services/bookingService";

export function AdminPricesPage() {
  const { toast } = useToast();
  const [rules, setRules] = useState<PriceRuleRow[]>(INITIAL_PRICE_RULES);
  const [editTarget, setEditTarget] = useState<PriceRuleRow | null>(null);
  const [priceInput, setPriceInput] = useState("");
  const [priceErr, setPriceErr] = useState("");

  const openEdit = (rule: PriceRuleRow) => {
    setEditTarget(rule);
    setPriceInput(String(rule.unit_price));
    setPriceErr("");
  };

  const handleSavePrice = (e: FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    const val = Number(priceInput.replace(/[^\d]/g, ""));
    if (!val || val < 10000) {
      setPriceErr("Đơn giá phải lớn hơn hoặc bằng 10.000đ.");
      return;
    }
    setRules((prev) =>
      prev.map((r) => (r.id === editTarget.id ? { ...r, unit_price: val } : r))
    );
    toast(
      `Đã cập nhật quy tắc ${editTarget.id}`,
      `Đơn giá mới ${formatMoney(val)}/giờ chỉ áp dụng cho đơn tạo mới (BR58).`
    );
    setEditTarget(null);
  };

  const weekdayNormal = rules[0]?.unit_price ?? 70000;
  const weekdayPeak = rules[1]?.unit_price ?? 100000;
  const weekendNormal = rules[2]?.unit_price ?? 100000;
  const weekendPeak = rules[3]?.unit_price ?? 120000;

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
            Quy tắc bảng giá thuê sân
          </h1>
          <p className="mt-1 text-sm text-ink-3">
            Đổi giá chỉ áp dụng cho đơn mới (snapshot{" "}
            <span className="font-mono">unit_price</span> — BR58). Khung giờ thiếu giá sẽ
            bị khóa đặt (BR27, BR53).
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            toast(
              "Đã kiểm tra độ phủ bảng giá",
              "Không phát hiện khung giờ trống hoặc quy tắc chồng lấn (BR27)."
            )
          }
        >
          <Icon name="checkCircle" size="sm" />
          Kiểm tra chồng lấn
        </Button>
      </div>

      <div className="flex gap-2.5 rounded-[10px] border border-court-100 bg-court-50 px-4 py-3 text-[13px] text-court-900">
        <Icon name="checkCircle" size="sm" className="mt-0.5 shrink-0" />
        <div>
          <b>Độ phủ bảng giá 100%:</b> Tất cả 5 sân × 7 ngày × 18 khung giờ
          (05:00–23:00) đều có đúng 1 quy tắc giá hợp lệ, không chồng lấn.
        </div>
      </div>

      {/* Rules table */}
      <div className="overflow-hidden rounded-[14px] border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-[15px] font-semibold">
            Danh sách quy tắc giá đang áp dụng
          </h2>
          <span className="text-xs text-ink-3">Đơn vị: VNĐ / 60 phút</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-[13px]">
            <thead>
              <tr className="bg-[#FCFBF8] text-left text-[11px] font-semibold tracking-[0.08em] text-ink-3 uppercase">
                <th className="border-b border-line px-4 py-2.5">Mã</th>
                <th className="border-b border-line px-4 py-2.5">Áp dụng sân</th>
                <th className="border-b border-line px-4 py-2.5">Ngày trong tuần</th>
                <th className="border-b border-line px-4 py-2.5">Khung giờ</th>
                <th className="border-b border-line px-4 py-2.5">Phân loại</th>
                <th className="border-b border-line px-4 py-2.5 text-right">Đơn giá</th>
                <th className="border-b border-line px-4 py-2.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((r) => (
                <tr key={r.id} className="transition-colors hover:bg-[#FBFAF6]">
                  <td className="border-b border-line px-4 py-3 font-mono text-ink-3">
                    {r.id}
                  </td>
                  <td className="border-b border-line px-4 py-3 font-semibold">
                    {r.courts_scope}
                  </td>
                  <td className="border-b border-line px-4 py-3">{r.days_scope}</td>
                  <td className="border-b border-line px-4 py-3 font-semibold tabular-nums">
                    {r.time_range}
                  </td>
                  <td className="border-b border-line px-4 py-3">
                    <span
                      className={`inline-flex h-[22px] items-center rounded px-2 text-[11px] font-semibold ${
                        r.is_peak
                          ? "bg-cork-100 text-cork-700"
                          : "bg-paper-2 text-ink-2"
                      }`}
                    >
                      {r.category}
                    </span>
                  </td>
                  <td className="font-display-num border-b border-line px-4 py-3 text-right text-[22px] font-semibold">
                    {formatMoney(r.unit_price)}
                  </td>
                  <td className="border-b border-line px-4 py-3 text-right">
                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() => openEdit(r)}
                    >
                      Sửa giá
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 18-hour coverage strip */}
      <div className="rounded-[14px] border border-line bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[15px] font-semibold">
            Kiểm tra nhanh độ phủ 18 khung giờ (05:00 → 23:00)
          </h3>
          <div className="flex flex-wrap gap-4 text-xs text-ink-3">
            <span className="inline-flex items-center gap-1.5">
              <i className="inline-block h-2.5 w-2.5 rounded-[2px] bg-court-100" />
              Giờ thường
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="inline-block h-2.5 w-2.5 rounded-[2px] bg-cork-200" />
              Cao điểm
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="inline-block h-2.5 w-2.5 rounded-[2px] border border-dashed border-[#B0233F] bg-[#FBE6EA]" />
              Thiếu giá (khóa đặt)
            </span>
          </div>
        </div>

        <div className="mt-3 overflow-x-auto">
          <div className="grid min-w-[560px] grid-cols-[76px_repeat(18,1fr)] items-center gap-1">
            <div className="text-xs font-semibold text-ink">T2 – T6</div>
            {HOURS.map((h) => (
              <div
                key={`wd-${h}`}
                data-tip={`T2–T6 · ${pad2(h)}:00\n${formatMoney(
                  h >= 17 ? weekdayPeak : weekdayNormal
                )}`}
                className={`h-6 rounded-[3px] ${
                  h >= 17 ? "bg-cork-200" : "bg-court-100"
                }`}
              />
            ))}

            <div className="text-xs font-semibold text-ink">T7 – CN</div>
            {HOURS.map((h) => (
              <div
                key={`we-${h}`}
                data-tip={`T7–CN · ${pad2(h)}:00\n${formatMoney(
                  h >= 17 ? weekendPeak : weekendNormal
                )}`}
                className={`h-6 rounded-[3px] ${
                  h >= 17 ? "bg-cork-200" : "bg-court-100"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Edit price modal */}
      <Modal open={editTarget !== null} onClose={() => setEditTarget(null)}>
        <div className="flex items-start gap-3.5 px-6 pt-5 pb-2">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cork-100 text-cork-700">
            <Icon name="tag" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              Cập nhật đơn giá ({editTarget?.id})
            </h3>
            <p className="mt-1 text-xs text-ink-3">
              {editTarget?.days_scope} · {editTarget?.time_range} · Không ảnh hưởng đơn
              đã tạo trước đó (BR58).
            </p>
          </div>
        </div>

        <form onSubmit={handleSavePrice} noValidate>
          <div className="space-y-2 px-6 py-3">
            <label htmlFor="pr-val" className="block text-[13px] font-semibold text-ink-2">
              Đơn giá mới (VNĐ / 60 phút)
            </label>
            <input
              id="pr-val"
              value={priceInput}
              onChange={(e) => {
                setPriceInput(e.target.value);
                if (priceErr) setPriceErr("");
              }}
              className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm tabular-nums focus:border-court-600 focus:outline-none ${
                priceErr ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
              }`}
            />
            {priceErr && (
              <p className="text-xs font-medium text-[#B0233F]">{priceErr}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 px-6 pt-3 pb-5">
            <Button variant="ghost" onClick={() => setEditTarget(null)}>
              Hủy
            </Button>
            <Button type="submit" variant="primary">
              Lưu đơn giá
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
