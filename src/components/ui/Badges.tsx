import React from "react";
import { cn, getSeverityColor, getStatusColor } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const isOnline = ["online", "operational", "healthy", "active", "valid", "connected"].includes(status.toLowerCase());
  const isCritical = ["offline", "critical", "expired", "failed", "open", "detected"].includes(status.toLowerCase());
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        getStatusColor(status),
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          isOnline ? "bg-emerald-500" : isCritical ? "bg-red-500 animate-pulse" : "bg-amber-500"
        )}
      />
      {status}
    </span>
  );
}

export function SeverityBadge({ severity, className }: { severity: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        getSeverityColor(severity),
        className
      )}
    >
      {severity}
    </span>
  );
}

interface StatCardProps {
  title: string;
  value: React.ReactNode;
  subtext?: string;
  trend?: string;
  trendPositive?: boolean;
  icon: React.ReactNode;
  accent?: "blue" | "cyan" | "green" | "amber" | "red";
}

export function StatCard({
  title,
  value,
  subtext,
  trend,
  trendPositive = true,
  icon,
  accent = "blue",
}: StatCardProps) {
  const accentMap = {
    blue: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    cyan: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
    green: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    amber: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    red: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  return (
    <div className="surface-card p-5 transition-all hover:border-blue-500/40">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</p>
        </div>
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl border", accentMap[accent])}>
          {icon}
        </div>
      </div>
      {(trend || subtext) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          {trend && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-medium",
                trendPositive ? "text-emerald-500" : "text-red-500"
              )}
            >
              {trendPositive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {trend}
            </span>
          )}
          {subtext && <span className="text-slate-500 dark:text-slate-400 truncate">{subtext}</span>}
        </div>
      )}
    </div>
  );
}
