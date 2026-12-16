import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { useToast } from "../../components/ui/ToastProvider";
import { formatHM } from "../../services/bookingService";
import {
  INITIAL_CHECKIN_DETAILS,
  type CheckInDetailRow,
} from "../../services/staffService";

type CheckInFilter = "ALL" | "IN_USE" | "UPCOMING" | "NO_SHOW_DUE";

export function StaffCheckInPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<CheckInDetailRow[]>(INITIAL_CHECKIN_DETAILS);
  const [filter, setFilter] = useState<CheckInFilter>("ALL");

  const counts = useMemo(
    () => ({
      ALL: rows.length,
      IN_USE: rows.filter((r) => r.status === "IN_USE").length,
      UPCOMING: rows.filter(
        (r) =>
          r.status === "CONFIRMED" ||
          r.status === "PENDING_VERIFICATION" ||
          r.status === "RESERVED"
      ).length,
      NO_SHOW_DUE: rows.filter((r) => r.status === "NO_SHOW_DUE").length,
    }),
    [rows]
  );

  const filtered = useMemo(() => {
    if (filter === "ALL") return rows;
    if (filter === "IN_USE") return rows.filter((r) => r.status === "IN_USE");
    if (filter === "NO_SHOW_DUE") {
      return rows.filter((r) => r.status === "NO_SHOW_DUE");
    }
    return rows.filter(
      (r) =>
        r.status === "CONFIRMED" ||
        r.status === "PENDING_VERIFICATION" ||
        r.status === "RESERVED"
    );
  }, [rows, filter]);

  const grouped = useMemo(() => {
    const map = new Map<string, CheckInDetailRow[]>();
    for (const item of filtered) {
      const list = map.get(item.start_time) ?? [];
      list.push(item);
      map.set(item.start_time, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const handleCheckIn = (item: CheckInDetailRow) => {
    const at = formatHM(new Date());
    setRows((prev) =>
      prev.map((r) =>
        r.id === item.id ? { ...r, status: "IN_USE", check_in_at: at } : r
      )
    );
    toast(`Đã Check-in ${item.court_code}`, `Lưu check_in_at lúc ${at} (${item.booking_code}).`);
  };

  const handleCheckOut = (item: CheckInDetailRow) => {
    const outAt = item.end_time;
    setRows((prev) =>
      prev.map((r) =>
        r.id === item.id ? { ...r, status: "COMPLETED", check_out_at: outAt } : r
      )
    );
    toast(
      `Đã Check-out ${item.court_code}`,
      `Ghi nhận hoàn thành lượt lúc ${outAt} (BR62 · ${item.booking_code}).`
    );
  };

  const handleNoShow = (item: CheckInDetailRow) => {
    setRows((prev) =>
      prev.map((r) => (r.id === item.id ? { ...r, status: "NO_SHOW" } : r))
    );
    toast(
      `Đã đánh dấu Vắng mặt (${item.court_code})`,
      "Ghi nhận NO_SHOW sau giờ kết thúc lượt, không hoàn tiền (BR25, BR33).",
      "warn"
    );
  };

  const filterButtons: Array<{ key: CheckInFilter; label: string }> = [
    { key: "ALL", label: `Tất cả (${counts.ALL})` },
    { key: "IN_USE", label: `Đang chơi (${counts.IN_USE})` },
    { key: "UPCOMING", label: `Sắp đến (${counts.UPCOMING})` },
    { key: "NO_SHOW_DUE", label: `Cần xử lý No-show (${counts.NO_SHOW_DUE})` },
  ];

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
            Vận hành nhận sân hôm nay
          </h1>
          <p className="mt-1 text-sm text-ink-3">
            Theo dõi từng lượt <span className="font-mono">booking_details</span> · No-show
            chỉ ghi nhận sau khi qua giờ kết thúc lượt (BR25).
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-0.5 rounded-[10px] bg-paper-2 p-1">
          {filterButtons.map((btn) => (
            <button
              key={btn.key}
              type="button"
              onClick={() => setFilter(btn.key)}
              className={`h-[30px] rounded-[7px] px-3 text-xs font-semibold transition-colors cursor-pointer ${
                filter === btn.key
                  ? "bg-white text-ink shadow-xs"
                  : "text-ink-3 hover:text-ink"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-[14px] border border-line bg-white px-6 py-12 text-center text-sm text-ink-3">
          Không có lượt chơi nào trong nhóm bộ lọc hiện tại.
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(([time, list]) => (
            <div key={time}>
              <div className="mb-2 flex items-center gap-3">
                <span className="font-display-num text-2xl leading-none font-bold text-ink">
                  {time}
                </span>
                <span className="h-px flex-1 bg-line-2" />
                <span className="text-xs text-ink-3">{list.length} lượt</span>
              </div>

              <div className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-white">
                {list.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 items-center gap-3 px-4 py-3.5 sm:grid-cols-[48px_minmax(0,1.2fr)_minmax(0,0.85fr)_auto] sm:gap-4"
                  >
                    <div
                      className={`font-display grid h-11 w-11 place-items-center rounded-[10px] text-[21px] font-bold ${
                        item.status === "IN_USE"
                          ? "bg-[#E7E5FA] text-[#4338A8]"
                          : "bg-paper-2 text-ink"
                      }`}
                    >
                      {item.court_code}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-ink">
                          {item.customer_name}
                        </span>
                        {item.is_walkin && (
                          <span className="rounded bg-cork-100 px-1.5 py-0.5 text-[11px] font-semibold text-cork-700">
                            Vãng lai
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-ink-3 tabular-nums">
                        {item.contact_phone} ·{" "}
                        <span className="font-mono">{item.booking_code}</span> ·{" "}
                        {item.start_time}–{item.end_time}
                      </div>
                    </div>

                    <div>
                      {item.status === "NO_SHOW_DUE" ? (
                        <StatusBadge
                          status="NO_SHOW"
                          labelOverride="Quá giờ · chưa đến"
                        />
                      ) : (
                        <StatusBadge
                          status={item.status}
                          pulse={item.status === "IN_USE"}
                        />
                      )}
                      {item.check_in_at && item.status === "IN_USE" && (
                        <div className="mt-1 text-xs text-ink-3 tabular-nums">
                          Nhận sân lúc {item.check_in_at}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-start sm:justify-end">
                      {item.status === "IN_USE" && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleCheckOut(item)}
                        >
                          <Icon name="check" size="sm" />
                          Hoàn thành (Check-out)
                        </Button>
                      )}
                      {item.status === "CONFIRMED" && (
                        <Button
                          variant="ink"
                          size="sm"
                          onClick={() => handleCheckIn(item)}
                        >
                          <Icon name="door" size="sm" />
                          Nhận sân (Check-in)
                        </Button>
                      )}
                      {item.status === "NO_SHOW_DUE" && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleNoShow(item)}
                        >
                          <Icon name="userX" size="sm" />
                          Đánh dấu Vắng mặt
                        </Button>
                      )}
                      {item.status === "PENDING_VERIFICATION" && (
                        <Link to={`/staff/payments?code=${item.booking_code}`}>
                          <Button variant="secondary" size="sm">
                            <Icon name="lock" size="sm" />
                            Xác minh tiền trước
                          </Button>
                        </Link>
                      )}
                      {item.status === "COMPLETED" && (
                        <span className="text-xs text-ink-3 tabular-nums">
                          Vào {item.check_in_at} · Ra {item.check_out_at}
                        </span>
                      )}
                      {item.status === "RESERVED" && (
                        <span className="text-xs text-ink-3">Đang giữ chỗ 15p</span>
                      )}
                      {item.status === "NO_SHOW" && (
                        <span className="text-xs text-[#B0233F]">
                          Đã chốt vắng mặt
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
