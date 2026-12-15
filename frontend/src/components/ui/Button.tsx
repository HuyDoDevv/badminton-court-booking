import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant =
  | "primary"
  | "ink"
  | "secondary"
  | "ghost"
  | "danger"
  | "danger-solid";

export type ButtonSize = "xs" | "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-court-700 text-white hover:bg-court-600 shadow-[inset_0_-1px_0_rgba(0,0,0,0.18)] border-transparent",
  ink: "bg-ink text-white hover:bg-ink-2 border-transparent",
  secondary:
    "bg-white text-ink border-line-2 hover:border-ink-3",
  ghost:
    "bg-transparent text-ink-2 hover:bg-ink/5 border-transparent",
  danger:
    "bg-white text-[#B0233F] border-[#F0AEBB] hover:bg-[#FBE6EA]",
  "danger-solid":
    "bg-[#B0233F] text-white hover:bg-[#941B33] border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "h-[26px] px-2.5 text-xs rounded-[6px] gap-1.5",
  sm: "h-8 px-3 text-[13px] rounded-[6px] gap-1.5",
  md: "h-10 px-4 text-sm rounded-[10px] gap-2",
  lg: "h-[50px] px-[22px] text-[15px] rounded-[10px] gap-2",
};

export function Button({
  variant = "primary",
  size = "md",
  block = false,
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center border font-semibold tracking-[-0.005em] whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-45 cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${block ? "w-full" : ""} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
