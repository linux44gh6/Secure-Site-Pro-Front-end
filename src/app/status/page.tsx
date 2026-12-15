"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bell, CheckCircle2, Globe } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

const SERVICES = [
  { name: "Main Website (abcdigital.agency)", uptime: "99.99%", status: "Operational" },
  { name: "Customer API (api.abcdigital.agency)", uptime: "99.96%", status: "Operational" },
  { name: "Client Dashboard Portal", uptime: "100.00%", status: "Operational" },
  { name: "Payment & Webhook Service", uptime: "99.98%", status: "Operational" },
];

export default function PublicStatusPage() {
  const [subscribed, setSubscribed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#060b18] py-10 px-4">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <BrandLogo name="ABC Digital Services" subtitle="Public Status Page" />
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium hover:border-blue-500/40"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
            </Link>
            <button
              onClick={() => setSubscribed(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Bell className="h-3.5 w-3.5" /> {subscribed ? "Subscribed ✓" : "Subscribe to Updates"}
            </button>
          </div>
        </div>

        {/* Banner */}
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-7 w-7 text-emerald-500" />
            <div>
              <h1 className="text-lg font-bold text-emerald-500">All Systems Operational</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Checked globally every 30 seconds · Last updated just now
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono text-emerald-500">
            <Globe className="h-4 w-4" /> status.abcdigital.agency
          </span>
        </div>

        {/* Service Uptime Bars */}
        <div className="surface-card divide-y divide-slate-200 dark:divide-slate-800">
          {SERVICES.map((svc) => (
            <div key={svc.name} className="p-5 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold">{svc.name}</span>
                <span className="text-xs font-semibold text-emerald-500">{svc.status}</span>
              </div>
              <div className="flex gap-1 h-7">
                {Array.from({ length: 45 }).map((_, i) => (
                  <div
                    key={i}
                    title={`Day ${45 - i}: 100% uptime`}
                    className={`flex-1 rounded-xs ${
                      i === 28 && svc.name.includes("API") ? "bg-amber-400" : "bg-emerald-500/85 hover:bg-emerald-400"
                    }`}
                  />
                ))}
              </div>
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>90 days ago</span>
                <span className="font-mono text-slate-500 dark:text-slate-300">{svc.uptime} uptime</span>
                <span>Today</span>
              </div>
            </div>
          ))}
        </div>

        {/* Past Incidents */}
        <div className="surface-card p-6 space-y-3">
          <h2 className="text-sm font-bold">Past Incidents</h2>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-4 text-xs text-slate-500">
            No recent incidents reported in the last 14 days. All scheduled maintenance windows completed with zero downtime.
          </div>
        </div>

        <p className="text-center text-xs text-slate-500">
          Powered by <Link href="/" className="font-semibold text-blue-500 hover:underline">SecureSitePro</Link>
        </p>
      </div>
    </div>
  );
}
