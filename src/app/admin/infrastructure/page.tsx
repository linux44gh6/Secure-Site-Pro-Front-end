"use client";

import React from "react";
import { Server } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badges";

const WORKERS = [
  { id: "wrk-us-east-01", region: "US-East (Virginia)", jobsPerMin: 1420, cpu: "41%", latency: "38ms", status: "Online" },
  { id: "wrk-eu-west-02", region: "EU-West (Dublin)", jobsPerMin: 1280, cpu: "36%", latency: "35ms", status: "Online" },
  { id: "wrk-eu-cen-03", region: "EU-Central (Frankfurt)", jobsPerMin: 1190, cpu: "44%", latency: "41ms", status: "Online" },
  { id: "wrk-ap-sg-04", region: "Asia-Pacific (Singapore)", jobsPerMin: 980, cpu: "32%", latency: "96ms", status: "Online" },
  { id: "wrk-sa-sp-05", region: "South America (São Paulo)", jobsPerMin: 610, cpu: "28%", latency: "148ms", status: "Online" },
];

export default function AdminInfrastructurePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Server className="h-5 w-5 text-cyan-500" /> Monitoring Infrastructure
        </h1>
        <p className="text-xs text-slate-500">Isolated global worker clusters with SSRF egress filtering, queue depth, and retry metrics.</p>
      </div>

      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Worker Node</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3">Checks / min</th>
              <th className="px-4 py-3">CPU Load</th>
              <th className="px-4 py-3">Avg Latency</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {WORKERS.map((w) => (
              <tr key={w.id}>
                <td className="px-4 py-3.5 font-mono font-semibold text-cyan-500">{w.id}</td>
                <td className="px-4 py-3.5">{w.region}</td>
                <td className="px-4 py-3.5 font-mono">{w.jobsPerMin}</td>
                <td className="px-4 py-3.5 font-mono">{w.cpu}</td>
                <td className="px-4 py-3.5 font-mono">{w.latency}</td>
                <td className="px-4 py-3.5"><StatusBadge status={w.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
