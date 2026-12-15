"use client";

import React, { useState } from "react";
import { Download, FileSearch, ShieldCheck } from "lucide-react";

const AUDIT_EVENTS = [
  { id: "AUD-8821", time: "2026-12-15 14:22 UTC", actor: "Milon Hossain (Owner)", category: "Permission", action: "Updated Sarah Chen role to Security Analyst", ip: "103.112.44.18" },
  { id: "AUD-8820", time: "2026-12-15 13:50 UTC", actor: "Sarah Chen (Analyst)", category: "Security", action: "Launched authorized OWASP scan on shop.apexcommerce.io", ip: "34.102.18.9" },
  { id: "AUD-8819", time: "2026-12-15 12:14 UTC", actor: "Marcus Vance (Developer)", category: "Config", action: "Rotated Webhook HMAC signing secret", ip: "18.141.90.12" },
  { id: "AUD-8818", time: "2026-12-15 10:05 UTC", actor: "Daniel Brooks (Client)", category: "Report Access", action: "Downloaded Monthly White-Label PDF Report", ip: "64.233.160.1" },
  { id: "AUD-8817", time: "2026-12-15 09:11 UTC", actor: "Milon Hossain (Owner)", category: "Login", action: "Authenticated via Email + 2FA TOTP", ip: "103.112.44.18" },
];

export default function AuditLogsPage() {
  const [cat, setCat] = useState("All");
  const [exported, setExported] = useState(false);

  const filtered = AUDIT_EVENTS.filter((e) => cat === "All" || e.category === cat);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FileSearch className="h-5 w-5 text-blue-500" /> Compliance & Audit Logs
          </h1>
          <p className="text-xs text-slate-500">
            Immutable organization audit trail covering logins, permission changes, security events, report access, and retention policies.
          </p>
        </div>
        <button
          onClick={() => {
            setExported(true);
            setTimeout(() => setExported(false), 2500);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <Download className="h-3.5 w-3.5" /> {exported ? "Compliance Evidence Exported ✓" : "Export Compliance Evidence"}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["All", "Security", "Permission", "Config", "Login", "Report Access"].map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                cat === c ? "bg-blue-600 text-white border-blue-600" : "border-slate-200 dark:border-slate-800 text-slate-500"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-500 font-semibold">
          <ShieldCheck className="h-4 w-4" /> Retention Policy: 365 Days (Immutable)
        </span>
      </div>

      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Event Action</th>
              <th className="px-4 py-3">Source IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((ev) => (
              <tr key={ev.id}>
                <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400">{ev.time}</td>
                <td className="px-4 py-3.5 font-semibold">{ev.actor}</td>
                <td className="px-4 py-3.5"><span className="rounded bg-blue-500/15 px-2 py-0.5 text-[11px] font-semibold text-blue-500">{ev.category}</span></td>
                <td className="px-4 py-3.5">{ev.action}</td>
                <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400">{ev.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
