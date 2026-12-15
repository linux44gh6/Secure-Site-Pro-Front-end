"use client";

import React from "react";
import { Check, Layers, X } from "lucide-react";
import { PLANS } from "@/lib/mock-data";

export default function AdminPlansPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Layers className="h-5 w-5 text-cyan-500" /> Plans & Feature Entitlements
        </h1>
        <p className="text-xs text-slate-500">
          No-code entitlement matrix controlling website quotas, scan limits, monitoring frequency, and white-label access.
        </p>
      </div>

      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Websites</th>
              <th className="px-4 py-3">Team</th>
              <th className="px-4 py-3">Scans</th>
              <th className="px-4 py-3">Uptime</th>
              <th className="px-4 py-3">API</th>
              <th className="px-4 py-3">White-Label</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {PLANS.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                <td className="px-4 py-3.5 font-bold">{p.name}</td>
                <td className="px-4 py-3.5 font-mono text-cyan-500">
                  {p.monthly === null ? "Custom" : `$${p.monthly}/mo`}
                </td>
                <td className="px-4 py-3.5">{p.limits.websites}</td>
                <td className="px-4 py-3.5">{p.limits.team}</td>
                <td className="px-4 py-3.5">{p.limits.scans}</td>
                <td className="px-4 py-3.5">{p.limits.uptime}</td>
                <td className="px-4 py-3.5">{p.limits.api}</td>
                <td className="px-4 py-3.5">
                  {p.limits.whiteLabel ? (
                    <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold"><Check className="h-3.5 w-3.5" /> Enabled</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-400"><X className="h-3.5 w-3.5" /> No</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
