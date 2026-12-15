import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  name?: string;
  subtitle?: string;
  accentColor?: string;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  name = "SecureSitePro",
  subtitle,
  accentColor,
  compact = false,
  className,
}: BrandLogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 text-white shadow-lg shadow-blue-600/25"
        style={accentColor ? { background: `linear-gradient(135deg, ${accentColor}, #06b6d4)` } : undefined}
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="2.2">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 2.5L4.5 5.8v5.7c0 4.9 3.2 9.4 7.5 10.7 4.3-1.3 7.5-5.8 7.5-10.7V5.8L12 2.5z"
          />
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 12.2l2.1 2.1 4.9-5" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight">
          <span className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
            {name}
          </span>
          {subtitle && (
            <span className="text-[10px] font-medium uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
