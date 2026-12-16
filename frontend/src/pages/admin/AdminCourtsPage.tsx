import { useState, type FormEvent } from "react";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useToast } from "../../components/ui/ToastProvider";
import {
  INITIAL_OPERATING_HOURS,
  type OperatingHourRow,
} from "../../services/adminService";
import { COURTS, type CourtInfo } from "../../services/bookingService";

export function AdminCourtsPage() {
  const { toast } = useToast();

  const [courts, setCourts] = useState<CourtInfo[]>(COURTS);
  const [hours, setHours] = useState<OperatingHourRow[]>(INITIAL_OPERATING_HOURS);

  const [addOpen, setAddOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [formErr, setFormErr] = useState<{ code?: string; name?: string }>({});

  const toggleCourtStatus = (target: CourtInfo) => {
    const nextStatus = target.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setCourts((prev) =>
      prev.map((c) => (c.id === target.id ? { ...c, status: nextStatus } : c))
    );
    toast(
      nextStatus === "ACTIVE"
        ? `Đã mở lại ${target.code}`
        : `Đã tạm ngưng ${target.code}`,
      nextStatus === "ACTIVE"
        ? "Sân đã nhận đặt lịch mới trở lại."
        : "Không xóa cứng sân đã có lịch sử; đơn cũ vẫn giữ nguyên."
    );
  };

  const handleAddCourt = (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    const err: { code?: string; name?: string } = {};
    if (!cleanCode) err.code = "Nhập mã sân (vd S6).";
    else if (courts.some((c) => c.code === cleanCode)) {
      err.code = `Mã sân ${cleanCode} đã tồn tại.`;
    }
    if (name.trim().length < 2) err.name = "Nhập tên hiển thị của sân.";
    setFormErr(err);
    if (Object.keys(err).length > 0) return;

    const newCourt: CourtInfo = {
      id: Math.max(...courts.map((c) => c.id)) + 1,
      code: cleanCode,
      name: name.trim(),
      note: note.trim() || "Thảm Enlio tiêu chuẩn",
      status: "ACTIVE",
    };
    setCourts((prev) => [...prev, newCourt]);
    setAddOpen(false);
    setCode("");
    setName("");
    setNote("");
    toast(
      `Đã tạo sân ${newCourt.code}`,
      `Cảnh báo: ${newCourt.code} chưa có quy tắc giá, hãy thiết lập ở mục Bảng giá (BR27).`,
      "warn"
    );
  };

  const updateHour = (
    dayOfWeek: number,
    patch: Partial<Pick<OperatingHourRow, "open_time" | "close_time" | "is_open">>
  ) => {
    setHours((prev) =>
      prev.map((h) => (h.day_of_week === dayOfWeek ? { ...h, ...patch } : h))
    );
  };

  const activeCount = courts.filter((c) => c.status === "ACTIVE").length;

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
            Quản lý sân &amp; giờ hoạt động
          </h1>
          <p className="mt-1 text-sm text-ink-3">
            Cơ sở khởi tạo 5 sân (S1–S5), có thể thêm sân mới · không xóa cứng sân đã
            có lịch sử đặt.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setFormErr({});
            setAddOpen(true);
          }}
        >
          <Icon name="plus" size="sm" />
          Thêm sân mới
        </Button>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        {/* Courts table */}
        <div className="overflow-hidden rounded-[14px] border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <div className="flex items-center gap-2 text-[15px] font-semibold">
              <Icon name="court" size="sm" />
              Danh sách sân ({courts.length})
            </div>
            <span className="rounded bg-court-100 px-2 py-0.5 text-[11px] font-semibold text-court-800">
              {activeCount} sân đang hoạt động
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-0 text-[13px]">
              <thead>
                <tr className="bg-[#FCFBF8] text-left text-[11px] font-semibold tracking-[0.08em] text-ink-3 uppercase">
                  <th className="border-b border-line px-4 py-2.5">Mã</th>
                  <th className="border-b border-line px-4 py-2.5">Tên sân &amp; ghi chú</th>
                  <th className="border-b border-line px-4 py-2.5">Trạng thái</th>
                  <th className="border-b border-line px-4 py-2.5 text-right">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody>
                {courts.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-[#FBFAF6]">
                    <td className="border-b border-line px-4 py-3">
                      <span className="font-display text-[22px] font-bold text-ink">
                        {c.code}
                      </span>
                    </td>
                    <td className="border-b border-line px-4 py-3">
                      <div className="font-semibold text-ink">{c.name}</div>
                      <div className="text-xs text-ink-3">{c.note}</div>
                    </td>
                    <td className="border-b border-line px-4 py-3">
                      <StatusBadge
                        status={c.status === "ACTIVE" ? "COMPLETED" : "CANCELLED"}
                        labelOverride={
                          c.status === "ACTIVE" ? "Đang hoạt động" : "Tạm ngưng"
                        }
                      />
                    </td>
                    <td className="border-b border-line px-4 py-3 text-right whitespace-nowrap">
                      <Button
                        variant={c.status === "ACTIVE" ? "secondary" : "primary"}
                        size="xs"
                        onClick={() => toggleCourtStatus(c)}
                      >
                        {c.status === "ACTIVE" ? "Tạm ngưng" : "Mở lại"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Operating hours */}
        <div className="overflow-hidden rounded-[14px] border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <div className="flex items-center gap-2 text-[15px] font-semibold">
              <Icon name="clock" size="sm" />
              Giờ hoạt động (operating_hours)
            </div>
            <Button
              variant="primary"
              size="xs"
              onClick={() =>
                toast(
                  "Đã lưu giờ hoạt động",
                  "Áp dụng khi sinh court_slots các ngày tiếp theo."
                )
              }
            >
              Lưu thay đổi
            </Button>
          </div>

          <div className="divide-y divide-line">
            {hours.map((row) => (
              <div
                key={row.day_of_week}
                className="grid grid-cols-[88px_1fr_auto] items-center gap-2.5 px-4 py-2.5 text-[13px]"
              >
                <span className="font-semibold text-ink">{row.day_label}</span>
                <div className="flex items-center gap-2">
                  <input
                    value={row.open_time}
                    disabled={!row.is_open}
                    onChange={(e) =>
                      updateHour(row.day_of_week, { open_time: e.target.value })
                    }
                    className="h-8 w-[76px] rounded-[6px] border border-line-2 bg-white px-2 text-center text-xs tabular-nums disabled:bg-paper disabled:text-ink-4"
                  />
                  <span className="text-ink-4">→</span>
                  <input
                    value={row.close_time}
                    disabled={!row.is_open}
                    onChange={(e) =>
                      updateHour(row.day_of_week, { close_time: e.target.value })
                    }
                    className="h-8 w-[76px] rounded-[6px] border border-line-2 bg-white px-2 text-center text-xs tabular-nums disabled:bg-paper disabled:text-ink-4"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateHour(row.day_of_week, { is_open: !row.is_open })
                  }
                  className={`h-[24px] rounded px-2 text-[11px] font-semibold cursor-pointer ${
                    row.is_open
                      ? "bg-court-100 text-court-800"
                      : "bg-paper-2 text-ink-3"
                  }`}
                >
                  {row.is_open ? "Mở cửa" : "Đóng cửa"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)}>
        <div className="flex items-start gap-3.5 px-6 pt-5 pb-2">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-court-50 text-court-700">
            <Icon name="court" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Thêm sân mới</h3>
            <p className="mt-1 text-xs text-ink-3">
              Nhớ cấu hình quy tắc giá cho sân mới để hệ thống mở đặt (BR27).
            </p>
          </div>
        </div>

        <form onSubmit={handleAddCourt} noValidate>
          <div className="space-y-3.5 px-6 py-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="ac-code" className="block text-[13px] font-semibold text-ink-2">
                  Mã sân (duy nhất)
                </label>
                <input
                  id="ac-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="VD: S6"
                  className={`h-[42px] w-full rounded-[10px] border bg-white px-3 font-mono text-sm uppercase focus:border-court-600 focus:outline-none ${
                    formErr.code ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                  }`}
                />
                {formErr.code && (
                  <p className="text-xs font-medium text-[#B0233F]">{formErr.code}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="ac-name" className="block text-[13px] font-semibold text-ink-2">
                  Tên hiển thị
                </label>
                <input
                  id="ac-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sân 6"
                  className={`h-[42px] w-full rounded-[10px] border bg-white px-3 text-sm focus:border-court-600 focus:outline-none ${
                    formErr.name ? "border-[#B0233F] bg-[#FFFBFC]" : "border-line-2"
                  }`}
                />
                {formErr.name && (
                  <p className="text-xs font-medium text-[#B0233F]">{formErr.name}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ac-note" className="block text-[13px] font-semibold text-ink-2">
                Mô tả ngắn
              </label>
              <input
                id="ac-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Thảm Enlio mới · khu vực cuối nhà thi đấu"
                className="h-[42px] w-full rounded-[10px] border border-line-2 bg-white px-3 text-sm focus:border-court-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 px-6 pt-3 pb-5">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Đóng
            </Button>
            <Button type="submit" variant="primary">
              Tạo sân
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
