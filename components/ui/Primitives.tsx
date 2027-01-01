import React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "md" | "sm";
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 rounded-[8px] cursor-pointer disabled:opacity-50 disabled:pointer-events-none",
        size === "md" ? "h-10 px-4 text-sm" : "h-8 px-3 text-xs",
        variant === "primary" &&
          "bg-[var(--primary)] text-[var(--on-primary)] hover:bg-[var(--primary-hover)]",
        variant === "secondary" &&
          "border border-[var(--border-control)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-subtle)]",
        variant === "ghost" &&
          "text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)]",
        variant === "danger" &&
          "bg-[var(--status-closed)] text-[var(--on-primary)] hover:opacity-90",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "brand" | "accent" | "success" | "merged" | "info" | "danger";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-xs font-medium",
        tone === "neutral" && "bg-[var(--surface-subtle)] text-[var(--text-muted)]",
        tone === "brand" && "bg-[var(--brand-soft)] text-[var(--primary)]",
        tone === "accent" && "bg-[var(--deadline)] text-[var(--on-deadline)]",
        tone === "success" && "bg-[var(--success-soft)] text-[var(--status-open)]",
        tone === "merged" && "bg-[var(--merged-soft)] text-[var(--status-merged)]",
        tone === "info" && "bg-[var(--info-soft)] text-[var(--primary)]",
        tone === "danger" && "bg-[var(--danger-soft)] text-[var(--status-closed)]",
        className
      )}
    >
      {children}
    </span>
  );
}
