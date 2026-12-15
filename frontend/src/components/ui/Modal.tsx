import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  size?: "lg" | "2xl";
  children: ReactNode;
}

export function Modal({ open, onClose, size = "lg", children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-80 grid place-items-center bg-[#08121f]/45 p-6 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`max-h-[calc(100vh-48px)] w-full overflow-auto rounded-[20px] bg-white shadow-(--shadow-pop) ${
          size === "2xl" ? "max-w-2xl" : "max-w-lg"
        }`}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
