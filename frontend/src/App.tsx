import { useEffect, useState } from "react";
import { apiClient, extractApiError } from "./api/client";
import type { APIResponse, CourtResponse, HealthStatus } from "./types/api";

export function App() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [courts, setCourts] = useState<CourtResponse[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkConnectivity() {
      try {
        const [healthRes, courtsRes] = await Promise.all([
          apiClient.get<APIResponse<HealthStatus>>("/health"),
          apiClient.get<APIResponse<CourtResponse[]>>("/courts"),
        ]);
        if (!active) return;
        setHealth(healthRes.data.data);
        setCourts(courtsRes.data.data ?? []);
      } catch (err) {
        if (!active) return;
        const apiErr = extractApiError(err);
        setErrorMsg(`${apiErr.code}: ${apiErr.message}`);
      } finally {
        if (active) setLoading(false);
      }
    }

    void checkConnectivity();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <header className="mb-8 rounded-2xl bg-slate-900 p-6 text-white shadow-sm">
        <p className="text-xs font-semibold tracking-wider text-emerald-400 uppercase">
          Badminton Court Booking System
        </p>
        <h1 className="mt-1 text-2xl font-bold">
          Hệ thống Đặt sân Cầu lông Trực tuyến
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Kiểm tra kết nối Frontend (React + Vite Proxy) → Backend (Go + Gin) → PostgreSQL 18.
        </p>
      </header>

      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-800">Trạng thái API & Cơ sở dữ liệu</h2>
        {loading ? (
          <p className="mt-2 text-sm text-slate-500">Đang kiểm tra kết nối...</p>
        ) : errorMsg ? (
          <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {errorMsg} — Hãy chắc chắn bạn đã chạy <code className="font-mono">make db-up</code> và{" "}
            <code className="font-mono">make be-run</code>.
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 font-medium text-emerald-800">
              API: {health?.status ?? "ok"}
            </span>
            <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 font-medium text-blue-800">
              PostgreSQL: {health?.database ?? "connected"}
            </span>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-800">
          Danh sách sân đang hoạt động ({courts.length})
        </h2>
        {loading ? (
          <p className="mt-2 text-sm text-slate-500">Đang tải danh sách sân...</p>
        ) : courts.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            Chưa có dữ liệu sân (hãy chạy <code className="font-mono">make db-seed</code>).
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {courts.map((court) => (
              <div
                key={court.id}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{court.name}</span>
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                    {court.code}
                  </span>
                </div>
                {court.description && (
                  <p className="mt-2 text-xs text-slate-600">{court.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
