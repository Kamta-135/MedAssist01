"use client";
import clsx from "clsx";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={clsx(
          "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
          variant === "primary" && "bg-clay text-white hover:bg-clay/90",
          variant === "secondary" && "bg-ink text-paper hover:bg-ink/90",
          variant === "ghost" && "bg-transparent text-ink hover:bg-ink/5 border border-line",
          variant === "danger" && "bg-red-600 text-white hover:bg-red-700",
          className
        )}
        {...props}
      >
        {loading ? "Please wait..." : children}
      </button>
    );
  }
);
Button.displayName = "Button";
