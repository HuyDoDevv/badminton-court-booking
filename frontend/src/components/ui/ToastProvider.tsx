import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { Icon, type IconName } from "../icons/Icons";

export type ToastKind = "ok" | "warn" | "err";

interface ToastItem {
  id: number;
  title: string;
  message?: string;
  kind: ToastKind;
}

interface ToastContextValue {
  toast: (title: string, message?: string, kind?: ToastKind) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const KIND_STYLE: Record<ToastKind, { icon: IconName; color: string }> = {
  ok: { icon: "checkCircle", color: "text-[#7FD8AE]" },
  warn: { icon: "alert", color: "text-[#F4C46A]" },
  err: { icon: "xCircle", color: "text-[#F59AAC]" },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (title: string, message?: string, kind: ToastKind = "ok") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setItems((prev) => [...prev.slice(-2), { id, title, message, kind }]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-5 bottom-5 z-120 flex w-[360px] max-w-[calc(100vw-40px)] flex-col gap-2"
      >
        {items.map((item) => {
          const meta = KIND_STYLE[item.kind];
          return (
            <div
              key={item.id}
              className="pointer-events-auto flex items-start gap-3 rounded-[10px] bg-ink px-3.5 py-3 text-[13px] text-white shadow-(--shadow-pop)"
            >
              <Icon name={meta.icon} className={`mt-0.5 ${meta.color}`} />
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{item.title}</div>
                {item.message && (
                  <div className="mt-0.5 text-white/75">{item.message}</div>
                )}
              </div>
              <button
                type="button"
                aria-label="Đóng thông báo"
                onClick={() => dismiss(item.id)}
                className="text-white/50 hover:text-white cursor-pointer"
              >
                <Icon name="x" size="sm" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
