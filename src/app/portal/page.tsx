"use client";

import React from "react";
import Link from "next/link";
import { Activity, ArrowLeft, Download, Globe, Lock, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { WEBSITES } from "@/lib/mock-data";
import { StatusBadge } from "@/components/ui/Badges";

export default function ClientPortalPage() {
  // Restricted tenant view: only websites assigned to Apex Retail Ltd
  const assignedSites = WEBSITES.filter((w) => w.client === "Apex Retail Ltd" || w.id === "site-1" || w.id === "site-5");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#060b18]">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0a1122] px-6 h-16 flex items-center justify-between">
        <BrandLogo name="ABC Digital Security" subtitle="Restricted Client Portal" accentColor="#2563eb" />
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-500">
            <Lock className="h-3 w-3" /> Isolated Client View: Apex Retail Ltd
          </span>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-semibold hover:border-blue-500/40"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Agency App
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome, Daniel Brooks</h1>
            <p className="text-xs text-slate-500">
              Live security, uptime, and performance overview for your assigned websites managed by ABC Digital Agency.
            </p>
          </div>
          <button className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500">
            <Download className="h-3.5 w-3.5" /> Download Monthly PDF Report
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="surface-card p-5">
            <p className="text-xs text-slate-500 flex items-center gap-1.5"><Globe className="h-4 w-4 text-blue-500" /> Assigned Websites</p>
            <p className="mt-1 text-2xl font-bold">{assignedSites.length}</p>
            <p className="text-[11px] text-emerald-500">All systems operational</p>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs text-slate-500 flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Avg Security Score</p>
            <p className="mt-1 text-2xl font-bold text-emerald-500">92 / 100</p>
            <p className="text-[11px] text-slate-400">0 Critical Vulnerabilities</p>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs text-slate-500 flex items-center gap-1.5"><Activity className="h-4 w-4 text-cyan-500" /> 30-Day Uptime</p>
            <p className="mt-1 text-2xl font-bold text-cyan-400">99.95%</p>
            <p className="text-[11px] text-slate-400">SLA Compliant</p>
          </div>
        </div>

        <div className="surface-card overflow-x-auto">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 text-sm font-bold">Your Monitored Websites</div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Website</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Uptime (30d)</th>
                <th className="px-4 py-3">Security</th>
                <th className="px-4 py-3">Performance</th>
                <th className="px-4 py-3">SSL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {assignedSites.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold">{s.name}</p>
                    <p className="font-mono text-[11px] text-slate-400">{s.domain}</p>
                  </td>
                  <td className="px-4 py-3.5"><StatusBadge status={s.status} /></td>
                  <td className="px-4 py-3.5 font-mono font-bold">{s.uptime30d}%</td>
                  <td className="px-4 py-3.5 font-mono text-emerald-500 font-bold">{s.securityScore}/100</td>
                  <td className="px-4 py-3.5 font-mono">{s.performanceScore}/100</td>
                  <td className="px-4 py-3.5"><StatusBadge status={s.sslStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
