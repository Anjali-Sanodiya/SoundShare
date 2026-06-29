import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const base =
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors";

  const variants: Record<string, string> = {
    default:
      "border-transparent bg-blue-600 text-white",
    secondary:
      "border-transparent bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100",
    destructive:
      "border-transparent bg-red-600 text-white",
    outline: "text-zinc-950 dark:text-zinc-50",
    success:
      "border-transparent bg-green-600 text-white",
    warning:
      "border-transparent bg-yellow-600 text-white",
  };

  return (
    <div className={cn(base, variants[variant], className)} {...props} />
  );
}

export { Badge };
