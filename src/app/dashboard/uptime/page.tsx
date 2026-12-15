"use client";

import React from "react";
import Link from "next/link";
import { Activity, ExternalLink, Globe, Lock } from "lucide-react";
import { WEBSITES } from "@/lib/mock-data";
import { StatusBadge } from "@/components/ui/Badges";

const REGIONS = [
  { name: "US-East (Virginia)", latency: "42 ms", status: "Operational" },
  { name: "US-West (Oregon)", latency: "68 ms", status: "Operational" },
  { name: "EU-West (Dublin)", latency: "39 ms", status: "Operational" },
  { name: "EU-Central (Frankfurt)", latency: "44 ms", status: "Operational" },
  { name: "Asia-Pacific (Singapore)", latency: "112 ms", status: "Operational" },
  { name: "South America (São Paulo)", latency: "154 ms", status: "Operational" },
];

export default function UptimeMonitoringPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Uptime, SSL & Domain Monitoring</h1>
          <p className="text-xs text-slate-500">
            Global multi-region HTTP/HTTPS availability checks, response times, SSL certificate expiry, and DNS monitoring.
          </p>
        </div>
        <Link
          href="/status"
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/15"
        >
          View Public Status Page <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Global Monitoring Regions */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {REGIONS.map((r) => (
          <div key={r.name} className="surface-card p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-cyan-500" />
              <div>
                <p className="text-xs font-semibold">{r.name}</p>
                <p className="text-[11px] text-emerald-500">{r.status}</p>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-300">{r.latency}</span>
          </div>
        ))}
      </div>

      {/* Uptime & SSL Table */}
      <div className="surface-card overflow-x-auto">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-500" /> Active HTTP/HTTPS Monitors
          </h2>
          <span className="text-xs text-slate-400">Check Interval: 30s</span>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Monitor</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">24h</th>
              <th className="px-4 py-3">7d</th>
              <th className="px-4 py-3">30d</th>
              <th className="px-4 py-3">90d</th>
              <th className="px-4 py-3">Avg Latency</th>
              <th className="px-4 py-3">SSL Expiry</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {WEBSITES.map((w) => (
              <tr key={w.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                <td className="px-4 py-3.5">
                  <p className="font-semibold">{w.name}</p>
                  <p className="font-mono text-[11px] text-slate-400">{w.domain}</p>
                </td>
                <td className="px-4 py-3.5"><StatusBadge status={w.status} /></td>
                <td className="px-4 py-3.5 font-mono">{w.uptime24h}%</td>
                <td className="px-4 py-3.5 font-mono">{w.uptime7d}%</td>
                <td className="px-4 py-3.5 font-mono font-bold">{w.uptime30d}%</td>
                <td className="px-4 py-3.5 font-mono">{w.uptime90d}%</td>
                <td className="px-4 py-3.5 font-mono">{w.responseTimeMs ? `${w.responseTimeMs} ms` : "Timeout"}</td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1.5">
                    <Lock className={`h-3.5 w-3.5 ${w.sslExpiryDays < 14 ? "text-red-500" : "text-emerald-500"}`} />
                    <span className="font-mono">{w.sslExpiryDays > 0 ? `${w.sslExpiryDays}d` : "Expired"}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
