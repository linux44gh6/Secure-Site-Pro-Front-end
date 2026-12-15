"use client";

import React, { useState } from "react";
import { BarChart3, Download, FileText, Mail, Sparkles } from "lucide-react";

const REPORT_TYPES = [
  { name: "Monthly Client Executive Summary", category: "Client Reports", format: "PDF (White-Label)", schedule: "1st of every month" },
  { name: "OWASP Vulnerability & Security Audit", category: "Security", format: "PDF / CSV", schedule: "Weekly (Monday)" },
  { name: "Global Uptime & SLA Compliance", category: "Uptime", format: "PDF / CSV", schedule: "Monthly" },
  { name: "Core Web Vitals & Speed Trend", category: "Performance", format: "PDF", schedule: "Bi-weekly" },
  { name: "SSL & Domain Expiration Digest", category: "SSL", format: "CSV", schedule: "Weekly" },
  { name: "API Latency & Reliability Report", category: "API Monitoring", format: "PDF / CSV", schedule: "Monthly" },
];

export default function ReportsPage() {
  const [whiteLabel, setWhiteLabel] = useState(true);
  const [generated, setGenerated] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-xs text-slate-500">Generate automated PDF/CSV reports with white-label agency branding and email delivery.</p>
        </div>
        <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3.5 py-2 text-xs font-semibold cursor-pointer">
          <input type="checkbox" checked={whiteLabel} onChange={(e) => setWhiteLabel(e.target.checked)} />
          <Sparkles className="h-3.5 w-3.5 text-cyan-500" /> Apply White-Label Branding
        </label>
      </div>

      {generated && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-500 font-medium">
          Generated <span className="font-bold">{generated}</span> ({whiteLabel ? "ABC Digital Agency Branded PDF" : "Standard PDF"}). Ready for download.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {REPORT_TYPES.map((rep) => (
          <div key={rep.name} className="surface-card p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-blue-500">
                  {rep.category}
                </span>
                <FileText className="h-4 w-4 text-slate-400" />
              </div>
              <h3 className="text-sm font-bold">{rep.name}</h3>
              <p className="text-xs text-slate-500">Format: {rep.format}</p>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <Mail className="h-3 w-3" /> Schedule: {rep.schedule}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setGenerated(rep.name)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <Download className="h-3.5 w-3.5" /> Export PDF
              </button>
              <button
                onClick={() => setGenerated(`${rep.name} (CSV)`)}
                className="rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-semibold hover:border-blue-500/40"
              >
                CSV
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
