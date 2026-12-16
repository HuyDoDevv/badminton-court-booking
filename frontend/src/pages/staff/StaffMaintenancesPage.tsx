import { useState, type FormEvent } from "react";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/ToastProvider";
import { useAuth } from "../../contexts/AuthContext";
import { COURTS, HOURS, pad2 } from "../../services/bookingService";
import {
  INITIAL_MAINTENANCES,
  type MaintenanceRow,
} from "../../services/staffService";

function formatDateVN(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export function StaffMaintenancesPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [rows, setRows] = useState<MaintenanceRow[]>(INITIAL_MAINTENANCES);
  const [courtCode, setCourtCode] = useState("S2");
  const [dateIso, setDateIso] = useState("2026-12-15");
  const [startHour, setStartHour] = useState(18);
  const [endHour, setEndHour] = useState(20);
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<{ time?: string; reason?: string }>({});
  const [conflictMsg, setConflictMsg] = useState("");

  const handleCancel = (item: MaintenanceRow) => {
    setRows((prev) => prev.filter((r) => r.id !== item.id));
    toast(
      `Đã hủy lịch bảo trì ${item.court_code}`,
      `Khung giờ ${item.time_range} ngày ${item.date_label} đã mở lại thành AVAILABLE.`
    );
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    const nextErr: { time?: string; reason?: string } = {};
    if (endHour <= startHour) {
      nextErr.time = "Giờ kết thúc phải lớn hơn giờ bắt đầu.";
    }
    if (reason.trim().length < 4) {
      nextErr.reason = "Nhập nội dung bảo trì (tối thiểu 4 ký tự).";
    }
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    // Demo BR30: conflict with active booking LV261215-7KQ2 on S2 18:00-20:00 (2026-12-15)
    if (
      courtCode === "S2" &&
      dateIso === "2026-12-15" &&
      startHour < 20 &&
      endHour > 18
    ) {
      const msg =
        "Không thể tạo bảo trì S2 (18:00–20:00) vì trùng với đơn LV261215-7KQ2 đang hiệu lực (BR30). Nếu là sự cố khẩn, báo Admin xử lý ở mục Sự cố.";
      setConflictMsg(msg);
      toast("Bị chặn trùng lịch đơn hiệu lực (BR30)", msg, "err");
      return;
    }

    setConflictMsg("");
    const newItem: MaintenanceRow = {
      id: `MT-${String(rows.length + 1).padStart(2, "0")}`,
      court_code: courtCode,
      date_label: formatDateVN(dateIso),
      time_range: `${pad2(startHour)}:00–${pad2(endHour)}:00`,
      reason: reason.trim(),
      created_by: user?.full_name ?? "Nguyễn Thu Hà",
    };

    setRows((prev) => [newItem, ...prev]);
    setReason("");
    toast(
      `Đã khóa bảo trì ${newItem.court_code}`,
      `${newItem.date_label} · ${newItem.time_range} đã chuyển sang BLOCKED.`
    );
  };

  return (
    <div className="min-w-0 space-y-5">
      <div>
        <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
          Lịch bảo trì định kỳ
        </h1>
        <p className="mt-1 text-sm text-ink-3">
          Chặn đặt mới trên các khung giờ bảo trì (BR07) · hệ thống tự từ chối nếu
          trùng với đơn còn hiệu lực (BR30).
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_380px]">
        {/* List */}
        <div className="overflow-hidden rounded-[14px] border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="text-[15px] font-semibold">Lịch bảo trì sắp tới</h2>
            <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-semibold text-ink-2">
              {rows.length} lịch đang hiệu lực
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-0 text-[13px]">
              <thead>
                <tr className="bg-[#FCFBF8] text-left text-[11px] font-semibold tracking-[0.08em] text-ink-3 uppercase">
                  <th className="border-b border-line px-4 py-2.5">Sân</th>
                  <th className="border-b border-line px-4 py-2.5">Thời gian</th>
                  <th className="border-b border-line px-4 py-2.5">Lý do</th>
                  <th className="border-b border-line px-4 py-2.5">Người tạo</th>
                  <th className="border-b border-line px-4 py-2.5 text-right">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-ink-3">
                      Chưa có lịch bảo trì nào đang hiệu lực.
                    </td>
                  </tr>
                ) : (
                  rows.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#FBFAF6]"
                    >
                      <td className="border-b border-line px-4 py-3">
                        <span className="font-display text-xl font-bold text-ink">
                          {item.court_code}
                        </span>
                      </td>
                      <td className="border-b border-line px-4 py-3 whitespace-nowrap">
                        <b className="font-semibold">{item.date_label}</b> ·{" "}
                        <span className="tabular-nums">{item.time_range}</span>
                      </td>
                      <td className="border-b border-line px-4 py-3 text-ink-2">
                        {item.reason}
                      </td>
                      <td className="border-b border-line px-4 py-3 text-ink-3 whitespace-nowrap">
                        {item.created_by}
                      </td>
                      <td className="border-b border-line px-4 py-3 text-right whitespace-nowrap">
                        <Button
                          variant="danger"
                          size="xs"
                          onClick={() => handleCancel(item)}
                        >
                          Hủy lịch
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create form */}
        <div className="rounded-[14px] border border-line bg-white">
          <div className="flex items-center gap-2 border-b border-line px-5 py-3.5 text-[15px] font-semibold">
            <Icon name="wrench" size="sm" />
            Tạo lịch bảo trì mới
          </div>

          <form onSubmit={handleCreate} noValidate className="space-y-3.5 p-5">
            {conflictMsg && (
              <div className="flex gap-2.5 rounded-[10px] border border-[#F0AEBB] bg-[#FBE6EA] px-3.5 py-2.5 text-xs leading-relaxed text-[#6E1426]">
                <Icon name="alert" size="sm" className="mt-0.5 shrink-0" />
                <div>{conflictMsg}</div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="mt-court" className="block text-[13px] font-semibold text-ink-2">
                Chọn sân
              </label>
              <select
                id="mt-court"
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
              <label htmlFor="mt-date" className="block text-[13px] font-semibold text-ink-2">
                Ngày bảo trì
              </label>
              <input
                id="mt-date"
                type="date"
                value={dateIso}
                onChange={(e) => setDateIso(e.target.value)}
                className="h-[42px] w-full rounded-[10px] border border-line-2 bg-white px-3 text-sm focus:border-court-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="mt-start" className="block text-[13px] font-semibold text-ink-2">
                  Từ giờ
                </label>
                <select
                  id="mt-start"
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
                <label htmlFor="mt-end" className="block text-[13px] font-semibold text-ink-2">
                  Đến giờ
                </label>
                <select
                  id="mt-end"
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
            {errors.time && (
              <p className="text-xs font-medium text-[#B0233F]">{errors.time}</p>
            )}

            <div className="space-y-1.5">
              <label htmlFor="mt-reason" className="block text-[13px] font-semibold text-ink-2">
                Nội dung bảo trì
              </label>
              <textarea
                id="mt-reason"
                rows={3}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (errors.reason) setErrors((p) => ({ ...p, reason: undefined }));
                }}
                placeholder="VD: Dán lại đường biên thảm sân"
                className={`w-full rounded-[10px] border bg-white px-3 py-2.5 text-sm focus:border-court-600 focus:outline-none ${
                  errors.reason ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                }`}
              />
              {errors.reason && (
                <p className="text-xs font-medium text-[#B0233F]">{errors.reason}</p>
              )}
            </div>

            <Button type="submit" variant="primary" block>
              Khóa khung giờ bảo trì
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
