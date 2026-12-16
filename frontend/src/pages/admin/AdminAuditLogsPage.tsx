import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Icon } from "../../components/icons/Icons";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import {
  INITIAL_AUDIT_LOGS,
  type AuditLogRow,
} from "../../services/adminService";

export function AdminAuditLogsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedLog, setSelectedLog] = useState<AuditLogRow | null>(null);

  const q = searchParams.get("q") ?? "";
  const entityFilter = searchParams.get("entity") ?? "ALL";

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "ALL") next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return INITIAL_AUDIT_LOGS.filter((log) => {
      if (entityFilter !== "ALL" && log.entity_type !== entityFilter) return false;
      if (!needle) return true;
      return (
        log.id.toLowerCase().includes(needle) ||
        log.actor_label.toLowerCase().includes(needle) ||
        log.action.toLowerCase().includes(needle) ||
        log.entity_label.toLowerCase().includes(needle)
      );
    });
  }, [q, entityFilter]);

  return (
    <div className="min-w-0 space-y-5">
      <div>
        <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink">
          Nhật ký thao tác nhạy cảm (audit_logs)
        </h1>
        <p className="mt-1 text-sm text-ink-3">
          Ghi nhận bất biến mọi thao tác khóa tài khoản, hủy sự cố, nhập STK thay khách
          và xác minh tài chính · bấm một dòng để so sánh{" "}
          <span className="font-mono">old_data</span> vs{" "}
          <span className="font-mono">new_data</span>.
        </p>
      </div>

      <div className="overflow-hidden rounded-[14px] border border-line bg-white">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-line bg-[#FCFBF8] px-4 py-3.5">
          <div className="relative min-w-[220px] flex-1 sm:max-w-[340px]">
            <Icon
              name="search"
              size="sm"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-4"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => updateParam("q", e.target.value)}
              placeholder="Tìm mã log, đối tượng, người thao tác..."
              className="h-[34px] w-full rounded-[6px] border border-line-2 bg-white pr-3 pl-9 text-[13px] focus:border-court-600 focus:outline-none"
            />
          </div>

          <select
            value={entityFilter}
            onChange={(e) => updateParam("entity", e.target.value)}
            className="h-[34px] rounded-[6px] border border-line-2 bg-white px-2.5 text-[13px] focus:border-court-600 focus:outline-none"
          >
            <option value="ALL">Mọi thực thể</option>
            <option value="refund_requests">refund_requests</option>
            <option value="incidents">incidents</option>
            <option value="users">users</option>
            <option value="price_rules">price_rules</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-[13px]">
            <thead>
              <tr className="bg-[#FCFBF8] text-left text-[11px] font-semibold tracking-[0.08em] text-ink-3 uppercase">
                <th className="border-b border-line px-4 py-2.5">Mã</th>
                <th className="border-b border-line px-4 py-2.5">Thời điểm</th>
                <th className="border-b border-line px-4 py-2.5">Người thực hiện</th>
                <th className="border-b border-line px-4 py-2.5">Hành động</th>
                <th className="border-b border-line px-4 py-2.5">Đối tượng</th>
                <th className="border-b border-line px-4 py-2.5 text-right">
                  Chi tiết
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-3">
                    Không có bản ghi nhật ký phù hợp.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr
                    key={log.id}
                    className="transition-colors hover:bg-[#FBFAF6]"
                  >
                    <td className="border-b border-line px-4 py-3 font-mono text-ink-3 whitespace-nowrap">
                      {log.id}
                    </td>
                    <td className="border-b border-line px-4 py-3 tabular-nums whitespace-nowrap">
                      {log.created_at}
                    </td>
                    <td className="border-b border-line px-4 py-3 font-semibold text-ink whitespace-nowrap">
                      {log.actor_label}
                    </td>
                    <td className="border-b border-line px-4 py-3">
                      <span className="inline-flex h-[22px] items-center rounded bg-paper-2 px-2 font-mono text-[11px] font-semibold text-ink-2">
                        {log.action}
                      </span>
                    </td>
                    <td className="border-b border-line px-4 py-3 font-mono text-xs text-ink-2 whitespace-nowrap">
                      {log.entity_label}
                    </td>
                    <td className="border-b border-line px-4 py-3 text-right whitespace-nowrap">
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => setSelectedLog(log)}
                      >
                        Xem old / new
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Diff Modal */}
      <Modal
        open={selectedLog !== null}
        onClose={() => setSelectedLog(null)}
        size="2xl"
      >
        <div className="flex items-start gap-3.5 px-6 pt-5 pb-2">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper-2 text-ink">
            <Icon name="history" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              {selectedLog?.id} · {selectedLog?.action}
            </h3>
            <p className="mt-1 text-xs text-ink-3">
              {selectedLog?.actor_label} · {selectedLog?.created_at} ·{" "}
              <span className="font-mono">{selectedLog?.entity_label}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 px-6 py-3 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 text-xs font-semibold text-ink-3">old_data</div>
            <pre className="overflow-x-auto rounded-[10px] border border-line bg-[#FAF9F5] p-3.5 font-mono text-xs leading-relaxed text-ink-2">
              {selectedLog?.old_data}
            </pre>
          </div>
          <div>
            <div className="mb-1.5 text-xs font-semibold text-court-700">
              new_data
            </div>
            <pre className="overflow-x-auto rounded-[10px] border border-court-200 bg-court-50/50 p-3.5 font-mono text-xs leading-relaxed text-court-900">
              {selectedLog?.new_data}
            </pre>
          </div>
        </div>

        <div className="flex justify-end px-6 pt-3 pb-5">
          <Button variant="ink" onClick={() => setSelectedLog(null)}>
            Đóng
          </Button>
        </div>
      </Modal>
    </div>
  );
}
