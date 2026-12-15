import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Body-level floating tooltip listening to `[data-tip]` elements.
 * Avoids pseudo-element collisions and `overflow` clipping on scrolling grids.
 */
export function GlobalTooltip() {
  const [tip, setTip] = useState<{
    text: string;
    left: number;
    top: number;
  } | null>(null);

  useEffect(() => {
    const show = (el: HTMLElement) => {
      const text = el.dataset.tip;
      if (!text) return;
      const rect = el.getBoundingClientRect();
      const approxWidth = Math.min(240, Math.max(110, text.length * 6.8));
      const left = Math.max(
        8,
        Math.min(window.innerWidth - approxWidth - 8, rect.left + rect.width / 2 - approxWidth / 2)
      );
      const top = rect.top > 56 ? rect.top - 8 : rect.bottom + 8;
      setTip({ text, left, top });
    };

    const onOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-tip]");
      if (target) show(target);
      else setTip(null);
    };

    const onOut = (e: MouseEvent) => {
      const next = (e.relatedTarget as HTMLElement | null)?.closest?.("[data-tip]");
      if (!next) setTip(null);
    };

    const hide = () => setTip(null);

    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);
    document.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);

    return () => {
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, []);

  if (!tip) return null;

  return createPortal(
    <div
      style={{ left: tip.left, top: tip.top }}
      className="pointer-events-none fixed z-200 -translate-y-full rounded-[7px] bg-ink px-2.5 py-1.5 text-center text-[11.5px] leading-snug font-medium whitespace-pre-line text-white shadow-(--shadow-float)"
    >
      {tip.text}
    </div>,
    document.body
  );
}
