"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, Bell, CheckCircle2, Download, Globe, LifeBuoy, Lock, ShieldCheck, User } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { INCIDENTS, SECURITY_FINDINGS, WEBSITES } from "@/lib/mock-data";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badges";

export default function ClientPortalPage() {
  const assignedSites = WEBSITES.filter((w) => w.client === "Apex Retail Ltd" || w.id === "site-1" || w.id === "site-5");
  const [tab, setTab] = useState<"websites" | "vulnerabilities" | "incidents" | "notifications" | "support" | "profile">("websites");
  const [supportMsg, setSupportMsg] = useState("");
  const [sentTicket, setSentTicket] = useState(false);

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

      <main className="mx-auto max-w-5xl p-6 space-y-6 animate-fade-up">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome, Daniel Brooks</h1>
            <p className="text-xs text-slate-500">
              Live security, uptime, vulnerability, incident, and report portal for your assigned websites.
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

        {/* Client Portal Navigation Tabs (Module 19 Complete) */}
        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
          {(
            [
              ["websites", "Assigned Websites"],
              ["vulnerabilities", "Vulnerabilities"],
              ["incidents", "Incident History"],
              ["notifications", "Notifications"],
              ["support", "Support Request"],
              ["profile", "Profile Settings"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === key ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "websites" && (
          <div className="surface-card overflow-x-auto">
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
        )}

        {tab === "vulnerabilities" && (
          <div className="surface-card p-5 space-y-3">
            {SECURITY_FINDINGS.slice(4, 6).map((f) => (
              <div key={f.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-xs flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2"><SeverityBadge severity={f.severity} /><span className="font-mono text-slate-400">{f.domain}</span></div>
                  <p className="font-semibold mt-1">{f.title}</p>
                </div>
                <StatusBadge status={f.status} />
              </div>
            ))}
          </div>
        )}

        {tab === "incidents" && (
          <div className="surface-card p-5 space-y-3">
            {INCIDENTS.slice(2).map((inc) => (
              <div key={inc.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-xs flex items-center justify-between">
                <div>
                  <p className="font-semibold">{inc.title}</p>
                  <p className="text-slate-400">{inc.website} · {inc.startedAt}</p>
                </div>
                <StatusBadge status={inc.stage} />
              </div>
            ))}
          </div>
        )}

        {tab === "notifications" && (
          <div className="surface-card p-5 space-y-2.5 text-xs">
            {[
              "Monthly Executive Security PDF Report delivered to daniel@apexcommerce.io",
              "SSL certificate auto-verified for shop.apexcommerce.io (142 days remaining)",
              "Weekly OWASP scan completed with 0 Critical findings",
            ].map((n) => (
              <div key={n} className="flex items-center gap-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3">
                <Bell className="h-4 w-4 text-blue-500 shrink-0" />
                <span>{n}</span>
              </div>
            ))}
          </div>
        )}

        {tab === "support" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSentTicket(true);
              setSupportMsg("");
            }}
            className="surface-card p-6 space-y-4 text-xs"
          >
            <h2 className="text-sm font-bold flex items-center gap-2"><LifeBuoy className="h-4 w-4 text-cyan-500" /> Contact Your Agency Team</h2>
            <textarea
              rows={3}
              required
              value={supportMsg}
              onChange={(e) => setSupportMsg(e.target.value)}
              placeholder="Describe your request or question for ABC Digital Agency..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent p-3 outline-none focus:border-blue-500"
            />
            <button className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500">
              Send Support Request
            </button>
            {sentTicket && (
              <p className="text-emerald-500 flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="h-4 w-4" /> Support request sent to your account manager!
              </p>
            )}
          </form>
        )}

        {tab === "profile" && (
          <div className="surface-card p-6 space-y-3 text-xs">
            <h2 className="text-sm font-bold flex items-center gap-2"><User className="h-4 w-4 text-blue-500" /> Client Profile Settings</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <input defaultValue="Daniel Brooks" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2" />
              <input defaultValue="daniel@apexcommerce.io" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2" />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
