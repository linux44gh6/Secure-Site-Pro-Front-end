import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getSeverityColor(severity: string) {
  switch (severity.toLowerCase()) {
    case "critical":
      return "bg-red-500/15 text-red-500 border-red-500/30";
    case "high":
      return "bg-orange-500/15 text-orange-500 border-orange-500/30";
    case "medium":
      return "bg-amber-500/15 text-amber-500 border-amber-500/30";
    case "low":
      return "bg-blue-500/15 text-blue-500 border-blue-500/30";
    default:
      return "bg-slate-500/15 text-slate-400 border-slate-500/30";
  }
}

export function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "online":
    case "operational":
    case "healthy":
    case "active":
    case "resolved":
    case "closed":
    case "valid":
    case "connected":
    case "paid":
      return "bg-emerald-500/15 text-emerald-500 border-emerald-500/30";
    case "degraded":
    case "warning":
    case "expiring soon":
    case "investigating":
    case "pending":
    case "maintenance":
      return "bg-amber-500/15 text-amber-500 border-amber-500/30";
    case "offline":
    case "critical":
    case "expired":
    case "failed":
    case "open":
    case "suspended":
    case "detected":
      return "bg-red-500/15 text-red-500 border-red-500/30";
    default:
      return "bg-blue-500/15 text-blue-500 border-blue-500/30";
  }
}
