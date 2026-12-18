"use client";

import React, { useState } from "react";
import { CheckCircle2, EyeOff, RefreshCw, ShieldAlert } from "lucide-react";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badges";

interface BreachRecord {
  id: string;
  email: string;
  domain: string;
  source: string;
  exposedData: string;
  severity: "Critical" | "High" | "Medium";
  status: "Open" | "Resolved";
  detectedAt: string;
}

const INITIAL_BREACHES: BreachRecord[] = [
  {
    id: "DRK-502",
    email: "admin@orbitlogistics.net",
    domain: "orbitlogistics.net",
    source: "Stealer Log Combo #2026-Q4",
    exposedData: "Plaintext Password + Session Cookie",
    severity: "Critical",
    status: "Open",
    detectedAt: "3 hours ago",
  },
  {
    id: "DRK-498",
    email: "billing@finpulse.com",
    domain: "finpulse.com",
    source: "Third-Party SaaS Vendor Dump",
    exposedData: "Email + Salted Password Hash",
    severity: "High",
    status: "Open",
    detectedAt: "2 days ago",
  },
  {
    id: "DRK-491",
    email: "ops@apexcommerce.io",
    domain: "apexcommerce.io",
    source: "Legacy Forum Breach (2024)",
    exposedData: "Email + Username",
    severity: "Medium",
    status: "Resolved",
    detectedAt: "14 days ago",
  },
];

export default function DarkWebMonitorPage() {
  const [breaches, setBreaches] = useState<BreachRecord[]>(INITIAL_BREACHES);
  const [domainInput, setDomainInput] = useState("");
  const [scanning, setScanning] = useState(false);

  const scanDomain = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainInput.trim()) return;
    setScanning(true);
    setTimeout(() => setScanning(false), 900);
  };

  const resolveBreach = (id: string) => {
    setBreaches((prev) => prev.map((b) => (b.id === id ? { ...b, status: "Resolved" } : b)));
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <EyeOff className="h-5 w-5 text-red-500" /> Dark Web & Credential Leak Monitor
        </h1>
        <p className="text-xs text-slate-500">
          Monitor client domains and executive emails across underground stealer logs, paste sites, and breach databases.
        </p>
      </div>

      <form onSubmit={scanDomain} className="surface-card p-4 flex flex-wrap gap-3">
        <input
          value={domainInput}
          onChange={(e) => setDomainInput(e.target.value)}
          placeholder="Check domain for credential leaks (e.g. clientdomain.com)"
          className="flex-1 min-w-[220px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 font-mono text-xs outline-none focus:border-blue-500"
        />
        <button className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500">
          <RefreshCw className={`h-3.5 w-3.5 ${scanning ? "animate-spin" : ""}`} />
          {scanning ? "Scanning Breach Feeds..." : "Scan Domain Now"}
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Monitored Client Domains</p>
          <p className="mt-1 text-2xl font-bold">12 Domains</p>
          <p className="text-[11px] text-slate-400">Continuous 24/7 dark web watch</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Open Exposed Credentials</p>
          <p className="mt-1 text-2xl font-bold text-red-500">{breaches.filter((b) => b.status === "Open").length} Active</p>
          <p className="text-[11px] text-amber-500">Immediate password rotation advised</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Remediated Exposures</p>
          <p className="mt-1 text-2xl font-bold text-emerald-500">{breaches.filter((b) => b.status === "Resolved").length} Secured</p>
          <p className="text-[11px] text-slate-400">2FA & credential reset confirmed</p>
        </div>
      </div>

      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Exposed Account</th>
              <th className="px-4 py-3">Breach Source</th>
              <th className="px-4 py-3">Leaked Data</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {breaches.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3.5"><SeverityBadge severity={b.severity} /></td>
                <td className="px-4 py-3.5">
                  <p className="font-mono font-semibold">{b.email}</p>
                  <p className="text-[11px] text-slate-400">{b.id} · {b.detectedAt}</p>
                </td>
                <td className="px-4 py-3.5">{b.source}</td>
                <td className="px-4 py-3.5 text-amber-500 font-medium">{b.exposedData}</td>
                <td className="px-4 py-3.5"><StatusBadge status={b.status} /></td>
                <td className="px-4 py-3.5 text-right">
                  {b.status === "Open" ? (
                    <button
                      onClick={() => resolveBreach(b.id)}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                    >
                      Mark Reset & Resolved
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Secured
                    </span>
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
