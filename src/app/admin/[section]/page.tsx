"use client";

import React from "react";
import { useParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { WORKSPACES } from "@/lib/mock-data";
import { StatusBadge } from "@/components/ui/Badges";

export default function AdminDynamicSectionPage() {
  const params = useParams();
  const section = String(params.section || "overview");
  const titleMap: Record<string, string> = {
    organizations: "Organizations & Multi-Tenant Workspaces",
    billing: "Subscriptions, Payments & Revenue",
    incidents: "Global Platform Incidents",
    support: "Customer Support Tickets",
    "audit-logs": "Super Admin & Security Audit Logs",
    settings: "Global Platform Settings",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{titleMap[section] || section}</h1>
        <p className="text-xs text-slate-500">Platform-level governance, multi-tenant visibility, and immutable audit trails.</p>
      </div>

      {section === "organizations" ? (
        <div className="surface-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Workspace</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Websites</th>
                <th className="px-4 py-3">Members</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {WORKSPACES.map((ws) => (
                <tr key={ws.id}>
                  <td className="px-4 py-3.5 font-semibold">{ws.name}</td>
                  <td className="px-4 py-3.5">{ws.type}</td>
                  <td className="px-4 py-3.5 text-cyan-500 font-medium">{ws.plan}</td>
                  <td className="px-4 py-3.5 font-mono">{ws.websitesCount}</td>
                  <td className="px-4 py-3.5 font-mono">{ws.membersCount}</td>
                  <td className="px-4 py-3.5"><StatusBadge status="Active" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="surface-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-500">
            <ShieldCheck className="h-4 w-4" /> Super Admin Module Ready
          </div>
          <div className="grid gap-3 md:grid-cols-2 text-xs">
            {[
              "2026-12-15 14:12 UTC · SuperAdmin updated Agency Plan white-label entitlement",
              "2026-12-15 13:45 UTC · Stripe webhook processed 14 recurring renewals ($1,240)",
              "2026-12-15 12:30 UTC · Support ticket #SUP-892 resolved in 18m SLA",
              "2026-12-15 11:05 UTC · Tenant isolation automated test suite passed (100%)",
            ].map((log) => (
              <div key={log} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 font-mono text-[11px] text-slate-400">
                {log}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
