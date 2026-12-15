import { Link } from "react-router-dom";
import { Icon, type IconName } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/ui/ToastProvider";
import { useAuth } from "../../contexts/AuthContext";
import type { NotificationItem } from "../../types/domain";

const TYPE_STYLE: Record<
  NotificationItem["type"],
  { icon: IconName; bg: string; fg: string }
> = {
  hold: { icon: "timer", bg: "bg-[#FBEFD5]", fg: "text-[#94600B]" },
  verify: { icon: "shield", bg: "bg-[#FCE6D6]", fg: "text-[#A4460F]" },
  ok: { icon: "checkCircle", bg: "bg-[#DDF1E6]", fg: "text-[#0E6B47]" },
  refund: { icon: "refund", bg: "bg-[#E1EAFB]", fg: "text-[#1F4FA8]" },
  warn: { icon: "alert", bg: "bg-[#FBE6EA]", fg: "text-[#B0233F]" },
};

export function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAuth();
  const { toast } = useToast();

  return (
    <div className="mx-auto max-w-[860px] px-4 py-7 sm:px-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Cập nhật trực tiếp trên website</span>
          <h1 className="mt-2 text-[28px] font-bold tracking-[-0.025em]">
            Thông báo
          </h1>
        </div>
        <Button
          variant="secondary"
          size="sm"
          disabled={unreadCount === 0}
          onClick={() => {
            markAllNotificationsRead();
            toast("Đã đánh dấu đã đọc tất cả");
          }}
        >
          <Icon name="check" size="sm" />
          Đánh dấu đã đọc tất cả
        </Button>
      </div>

      <div className="mt-5 overflow-hidden rounded-[14px] border border-line bg-white">
        {notifications.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-ink-3">
            Chưa có thông báo nào.
          </div>
        ) : (
          notifications.map((item) => {
            const st = TYPE_STYLE[item.type];
            return (
              <Link
                key={item.id}
                to={item.link_to ?? "/my-bookings"}
                onClick={() => markNotificationRead(item.id)}
                className={`grid grid-cols-[38px_minmax(0,1fr)_auto] items-start gap-3.5 border-b border-line px-5 py-4 transition-colors last:border-b-0 ${
                  !item.is_read
                    ? "bg-court-50 hover:bg-court-100/50"
                    : "hover:bg-[#FBFAF6]"
                }`}
              >
                <span
                  className={`grid h-[38px] w-[38px] place-items-center rounded-[10px] ${st.bg} ${st.fg}`}
                >
                  <Icon name={st.icon} />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-ink">{item.title}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-3">
                    {item.body}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className="text-xs text-ink-3 tabular-nums">
                    {item.created_at}
                  </span>
                  {!item.is_read && (
                    <span className="h-2 w-2 rounded-full bg-court-600" />
                  )}
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
