"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bell, CheckCircle2, Clock, Globe, ShieldCheck, Wrench, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LivePulseDot } from "@/components/ui/MotionWidgets";

const GROUPS = [
  {
    group: "Core Web Infrastructure",
    services: [
      { name: "Main Website", host: "abcdigital.agency", uptime: "99.99%", latency: "112ms", status: "Operational" },
      { name: "Client Dashboard Portal", host: "portal.abcdigital.agency", uptime: "100.00%", latency: "94ms", status: "Operational" },
    ],
  },
  {
    group: "API & Edge Services",
    services: [
      { name: "Customer REST API", host: "api.abcdigital.agency", uptime: "99.96%", latency: "148ms", status: "Operational", dipDay: 28 },
      { name: "Webhook & Billing Engine", host: "hooks.abcdigital.agency", uptime: "99.98%", latency: "126ms", status: "Operational" },
    ],
  },
];

export default function PublicStatusPage() {
  const [showSub, setShowSub] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-slate-100">
      {/* Minimal Centered Top Bar */}
      <header className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#081020]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <BrandLogo name="ABC Digital Services" subtitle="System Status" />
          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard/status-pages"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Manage in Dashboard
            </Link>
            <button
              onClick={() => setShowSub(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Bell className="h-3.5 w-3.5" /> {subscribed ? "Subscribed ✓" : "Get Updates"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8 animate-fade-up">
        {/* Sleek Operational Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-emerald-500/12 via-emerald-500/5 to-cyan-500/10 p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30">
                <CheckCircle2 className="h-6 w-6 text-emerald-500" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <LivePulseDot color="emerald" />
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">All Systems Operational</h1>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5" /> Monitored across 8 global regions · Updated seconds ago
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">90-Day Overall Uptime</p>
              <p className="font-mono text-2xl font-extrabold text-emerald-500">99.98%</p>
            </div>
          </div>
        </div>

        {/* Grouped Services */}
        <div className="space-y-5">
          {GROUPS.map((grp) => (
            <div key={grp.group} className="surface-card overflow-hidden">
              <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#081020] px-5 py-3 flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">{grp.group}</h2>
                <span className="text-[11px] font-semibold text-emerald-500">All Operational</span>
              </div>
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {grp.services.map((svc) => (
                  <div key={svc.name} className="p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold">{svc.name}</p>
                        <p className="font-mono text-[11px] text-slate-400">{svc.host}</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="rounded-md bg-slate-100 dark:bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-500">
                          {svc.latency}
                        </span>
                        <span className="font-semibold text-emerald-500">{svc.status}</span>
                      </div>
                    </div>

                    {/* Crisp 90-day uptime bars */}
                    <div className="flex gap-[3px] h-6">
                      {Array.from({ length: 60 }).map((_, i) => (
                        <div
                          key={i}
                          title={`Day ${60 - i}: ${svc.dipDay === i ? "99.2% (Brief latency spike)" : "100% Operational"}`}
                          className={`flex-1 rounded-[2px] transition-all hover:scale-y-110 ${
                            svc.dipDay === i
                              ? "bg-amber-400"
                              : "bg-emerald-500/80 hover:bg-emerald-400"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>90 days ago</span>
                      <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">{svc.uptime} uptime</span>
                      <span>Today</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Maintenance & Incident History */}
        <div className="grid gap-5 md:grid-cols-2">
          <div className="surface-card p-5 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Wrench className="h-3.5 w-3.5 text-amber-500" /> Scheduled Maintenance
            </h3>
            <p className="text-xs font-semibold">Zero-Downtime DB Index Optimization</p>
            <p className="text-xs text-slate-500">Dec 20, 2026 · 02:00–02:30 UTC · No service interruption expected.</p>
          </div>

          <div className="surface-card p-5 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Past Incidents (14 Days)
            </h3>
            <p className="text-xs text-slate-500">
              No downtime incidents reported in the past 14 days. All automated SSL & security checks passed.
            </p>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800 pt-6 text-xs text-slate-500">
          <span className="flex items-center gap-1.5 font-mono">
            <Globe className="h-3.5 w-3.5 text-cyan-500" /> status.abcdigital.agency
          </span>
          <span>
            Monitored by{" "}
            <Link href="/" className="font-semibold text-blue-500 hover:underline">
              SecureSitePro
            </Link>
          </span>
        </footer>
      </main>

      {/* Subscribe Modal */}
      {showSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubscribed(true);
              setShowSub(false);
            }}
            className="w-full max-w-sm surface-card p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Subscribe to Status Updates</h2>
              <button type="button" onClick={() => setShowSub(false)} className="text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">Receive instant email alerts for incidents or scheduled maintenance.</p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 text-xs outline-none focus:border-blue-500"
            />
            <button className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500">
              Subscribe
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
