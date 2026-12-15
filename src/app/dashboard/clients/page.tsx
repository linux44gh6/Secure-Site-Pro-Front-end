"use client";

import React from "react";
import Link from "next/link";
import { Briefcase, ExternalLink, Globe, Shield, UserCheck } from "lucide-react";
import { CLIENTS } from "@/lib/mock-data";
import { StatusBadge } from "@/components/ui/Badges";

export default function ClientsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Agency Clients</h1>
          <p className="text-xs text-slate-500">
            Manage client accounts, assigned websites, branded reports, and restricted Client Portal access.
          </p>
        </div>
        <Link
          href="/portal"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <UserCheck className="h-4 w-4" /> Preview Client Portal <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {CLIENTS.map((cl) => (
          <div key={cl.id} className="surface-card p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 font-bold text-sm">
                  {cl.company.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-sm font-bold">{cl.company}</h3>
                  <p className="text-xs text-slate-500">{cl.name} · {cl.country}</p>
                </div>
              </div>
              <StatusBadge status={cl.status} />
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3 text-center">
              <div>
                <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1"><Globe className="h-3 w-3" /> Sites</p>
                <p className="text-sm font-bold">{cl.websitesCount}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1"><Shield className="h-3 w-3" /> Security</p>
                <p className="text-sm font-bold text-blue-500">{cl.avgSecurityScore}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Uptime</p>
                <p className="text-sm font-bold text-emerald-500">{cl.avgUptime}%</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-400">Lead: {cl.assignedLead}</span>
              <Link href="/portal" className="font-semibold text-blue-500 hover:underline">
                {cl.portalEnabled ? "Open Portal →" : "Enable Portal"}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
