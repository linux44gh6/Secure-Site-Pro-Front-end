"use client";

import React from "react";
import { CalendarClock, CheckCircle2, Database, HardDrive } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badges";

const TASKS = [
  { name: "Weekly OWASP Safe Vulnerability Scan", target: "All 6 Verified Websites", freq: "Every Monday 02:00 UTC", status: "Active" },
  { name: "Monthly White-Label Client PDF Delivery", target: "12 Agency Clients", freq: "1st of Month 08:00 UTC", status: "Active" },
  { name: "Daily SSL & DNS Record Drift Check", target: "All Production Domains", freq: "Daily 00:30 UTC", status: "Active" },
  { name: "Scheduled Maintenance Window", target: "portal.orbitlogistics.net", freq: "Dec 18, 03:00–04:00 UTC", status: "Pending" },
];

const BACKUPS = [
  { site: "shop.apexcommerce.io", provider: "AWS S3", lastBackup: "2 hours ago", retention: "30 Days", status: "Healthy" },
  { site: "app.finpulse.com", provider: "Cloudflare R2", lastBackup: "6 hours ago", retention: "90 Days", status: "Healthy" },
  { site: "portal.orbitlogistics.net", provider: "AWS S3", lastBackup: "38 hours ago", retention: "14 Days", status: "Warning" },
];

export default function ScheduledTasksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Scheduled Tasks & Backup Monitoring</h1>
        <p className="text-xs text-slate-500">Automated scan schedules, maintenance windows, and third-party backup recovery health.</p>
      </div>

      <div className="surface-card p-5 space-y-4">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-blue-500" /> Automated Schedules
        </h2>
        <div className="space-y-2.5">
          {TASKS.map((t) => (
            <div key={t.name} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs">
              <div>
                <p className="font-semibold">{t.name}</p>
                <p className="text-[11px] text-slate-400">{t.target} · {t.freq}</p>
              </div>
              <StatusBadge status={t.status} />
            </div>
          ))}
        </div>
      </div>

      <div className="surface-card p-5 space-y-4">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <HardDrive className="h-4 w-4 text-cyan-500" /> Third-Party Backup & Recovery Status
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {BACKUPS.map((b) => (
            <div key={b.site} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold">{b.site}</span>
                <StatusBadge status={b.status} />
              </div>
              <p className="text-slate-500 flex items-center gap-1.5"><Database className="h-3.5 w-3.5" /> {b.provider} · {b.retention}</p>
              <p className="text-[11px] text-slate-400 flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-emerald-500" /> Last verified: {b.lastBackup}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
