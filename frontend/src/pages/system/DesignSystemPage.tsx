import { useState } from "react";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useToast } from "../../components/ui/ToastProvider";
import { useAuth } from "../../contexts/AuthContext";
import type { BookingStatus } from "../../types/domain";

const SWATCHES = [
  { name: "Court 700", hex: "#0E5A45", note: "Hành động chính" },
  { name: "Court 900", hex: "#072E24", note: "Nền tối khách" },
  { name: "Cork 500", hex: "#B88746", note: "Cao điểm / Đế cầu" },
  { name: "Paper", hex: "#F5F3EC", note: "Nền sáng ngà" },
  { name: "Ink", hex: "#0F1B17", note: "Chữ chính" },
  { name: "Navy 900", hex: "#0C1A2B", note: "Sidebar Staff/Admin" },
];

const ALL_STATUSES: BookingStatus[] = [
  "PENDING_PAYMENT",
  "PENDING_VERIFICATION",
  "CONFIRMED",
  "IN_USE",
  "COMPLETED",
  "CANCELLED",
  "EXPIRED",
  "NO_SHOW",
  "CLOSED",
];

export function DesignSystemPage() {
  const { toast } = useToast();
  const { user, loginAsRole, logout } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-7">
      <span className="eyebrow">Design Language · Court Line</span>
      <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] sm:text-4xl">
        Hệ thống thiết kế &amp; Kiểm thử nền FE-01
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-3">
        Trang xác minh token màu, typography, 9 StatusBadge, 5 trạng thái ô lưới sân,
        ToastProvider (tối đa 3), Modal, Tooltip nổi và chuyển nhanh vai trò mock.
      </p>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">1. Bảng màu cốt lõi</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {SWATCHES.map((s) => (
            <div
              key={s.name}
              className="overflow-hidden rounded-[10px] border border-line bg-white"
            >
              <div className="h-16" style={{ backgroundColor: s.hex }} />
              <div className="p-3">
                <div className="text-[13px] font-semibold">{s.name}</div>
                <div className="font-mono text-[11px] text-ink-3">{s.hex}</div>
                <div className="mt-0.5 text-xs text-ink-3">{s.note}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">2. 9 StatusBadge chuẩn hóa</h2>
        <div className="mt-3 flex flex-wrap gap-2.5 rounded-[14px] border border-line bg-white p-5">
          {ALL_STATUSES.map((s) => (
            <StatusBadge
              key={s}
              status={s}
              pulse={s === "PENDING_PAYMENT" || s === "IN_USE"}
            />
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">
          3. 5 Trạng thái ô Lưới đặt sân (hỗ trợ mù màu bằng họa tiết gạch chéo)
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 rounded-[14px] border border-line bg-white p-5 sm:grid-cols-5">
          <div
            data-tip="S1 · 18:00–19:00&#10;100.000đ"
            className="flex h-16 cursor-pointer flex-col items-center justify-center rounded-lg border border-court-500 bg-white transition-colors hover:bg-court-50"
          >
            <span className="font-display-num text-xl font-semibold">100k</span>
            <span className="text-[10px] font-semibold text-ink-3">Còn trống</span>
          </div>
          <div className="relative flex h-16 flex-col items-center justify-center rounded-lg bg-court-700 text-white">
            <span className="absolute top-1.5 right-1.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-white text-court-700">
              <Icon name="check" className="h-2.5 w-2.5" />
            </span>
            <span className="font-display-num mt-1 text-xl font-semibold">100k</span>
            <span className="text-[10px] font-semibold text-white/85">Đang chọn</span>
          </div>
          <div className="flex h-16 flex-col items-center justify-center rounded-lg border border-[#EDCB85] bg-[#FBEFD5] text-[#94600B]">
            <span className="text-xs font-semibold">Đang giữ (15p)</span>
          </div>
          <div className="hatch-slate flex h-16 flex-col items-center justify-center rounded-lg border border-line-2 text-[#4D5652]">
            <span className="text-xs font-semibold">Đã đặt</span>
          </div>
          <div className="hatch-rose flex h-16 flex-col items-center justify-center rounded-lg border border-[#F0AEBB] text-[#B0233F]">
            <span className="text-xs font-semibold">Bảo trì / Khóa</span>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">
          4. Nút hành động, Toast (tối đa 3), Modal &amp; Chuyển vai trò mock
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-2.5 rounded-[14px] border border-line bg-white p-5">
          <Button
            variant="primary"
            onClick={() =>
              toast("Đặt sân thành công", "Đơn LV261215-7KQ2 đang giữ chỗ 15 phút.")
            }
          >
            Thử Toast thành công
          </Button>
          <Button
            variant="danger"
            onClick={() =>
              toast("Cảnh báo hết hạn", "Đơn giữ chỗ chỉ còn dưới 3 phút.", "warn")
            }
          >
            Thử Toast cảnh báo
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast("Khung giờ vừa có người đặt", "Vui lòng chọn khung giờ khác.", "err")
            }
          >
            Thử Toast lỗi
          </Button>
          <Button variant="ink" onClick={() => setModalOpen(true)}>
            Mở Modal mẫu
          </Button>

          <div className="ml-auto flex flex-wrap items-center gap-2 border-l border-line pl-4 text-xs">
            <span className="text-ink-3">
              Vai trò hiện tại: <b className="text-ink">{user?.role ?? "GUEST"}</b>
            </span>
            <Button size="xs" variant="secondary" onClick={() => loginAsRole("CUSTOMER")}>
              Customer
            </Button>
            <Button size="xs" variant="secondary" onClick={() => loginAsRole("STAFF")}>
              Staff
            </Button>
            <Button size="xs" variant="secondary" onClick={() => loginAsRole("ADMIN")}>
              Admin
            </Button>
            <Button size="xs" variant="ghost" onClick={logout}>
              Guest
            </Button>
          </div>
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <div className="flex items-start gap-3.5 px-6 pt-5 pb-2">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-court-50 text-court-700">
            <Icon name="ticket" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Kiểm thử Modal chuẩn FE-01</h3>
            <p className="mt-1 text-xs text-ink-3">
              Nhấn ESC hoặc click nền mờ bên ngoài để đóng.
            </p>
          </div>
        </div>
        <div className="px-6 py-3 text-sm text-ink-2">
          Modal dùng portal trực tiếp lên <code>document.body</code>, hỗ trợ hai kích
          thước <code>max-w-lg</code> và <code>max-w-2xl</code> đúng chuẩn{" "}
          <code>docs/08</code>.
        </div>
        <div className="flex justify-end gap-2 px-6 pt-3 pb-5">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>
            Đóng
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setModalOpen(false);
              toast("Đã xác nhận Modal");
            }}
          >
            Xác nhận
          </Button>
        </div>
      </Modal>
    </div>
  );
}
