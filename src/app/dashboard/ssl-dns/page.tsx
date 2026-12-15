"use client";

import React, { useState } from "react";
import { CheckCircle2, Globe, Lock, RefreshCw } from "lucide-react";
import { WEBSITES } from "@/lib/mock-data";
import { StatusBadge } from "@/components/ui/Badges";

const DNS_RECORDS = [
  { type: "A", host: "@", value: "104.21.48.192", ttl: "300s", propagation: "100% (6/6)" },
  { type: "AAAA", host: "@", value: "2606:4700:3034::6815:30c0", ttl: "300s", propagation: "100% (6/6)" },
  { type: "CNAME", host: "www", value: "shop.apexcommerce.io", ttl: "300s", propagation: "100% (6/6)" },
  { type: "MX", host: "@", value: "10 aspmx.l.google.com", ttl: "3600s", propagation: "100% (6/6)" },
  { type: "TXT", host: "@", value: "v=spf1 include:_spf.google.com ~all", ttl: "3600s", propagation: "100% (6/6)" },
  { type: "NS", host: "@", value: "ns1.cloudflare.com / ns2.cloudflare.com", ttl: "86400s", propagation: "100% (6/6)" },
];

export default function SslDnsPage() {
  const [selectedDomain, setSelectedDomain] = useState(WEBSITES[0].domain);
  const [checking, setChecking] = useState(false);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">SSL Certificate, Domain & DNS Monitoring</h1>
          <p className="text-xs text-slate-500">
            Certificate chain validation, SSL health scores, domain expiry alerts, and A/AAAA/CNAME/MX/TXT/NS DNS tracking.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedDomain}
            onChange={(e) => setSelectedDomain(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3 py-2 text-xs font-mono outline-none"
          >
            {WEBSITES.map((w) => (
              <option key={w.id} value={w.domain}>{w.domain}</option>
            ))}
          </select>
          <button
            onClick={() => {
              setChecking(true);
              setTimeout(() => setChecking(false), 800);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} /> Check Propagation
          </button>
        </div>
      </div>

      {/* SSL Health Table */}
      <div className="surface-card overflow-x-auto">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2"><Lock className="h-4 w-4 text-emerald-500" /> SSL & Domain Expiration Overview</h2>
          <span className="text-xs text-slate-400">Auto-reminders: 30d / 14d / 7d</span>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Domain</th>
              <th className="px-4 py-3">SSL Status</th>
              <th className="px-4 py-3">Issuer & Chain</th>
              <th className="px-4 py-3">SSL Expiry</th>
              <th className="px-4 py-3">Domain Expiry</th>
              <th className="px-4 py-3">SSL Grade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {WEBSITES.map((w) => (
              <tr key={w.id}>
                <td className="px-4 py-3.5 font-mono font-semibold">{w.domain}</td>
                <td className="px-4 py-3.5"><StatusBadge status={w.sslStatus} /></td>
                <td className="px-4 py-3.5">{w.sslIssuer} · Valid Chain</td>
                <td className="px-4 py-3.5 font-mono">{w.sslExpiryDays > 0 ? `${w.sslExpiryDays} days` : "Expired"}</td>
                <td className="px-4 py-3.5 font-mono">{w.domainExpiryDays} days</td>
                <td className="px-4 py-3.5 font-bold text-emerald-500">{w.sslStatus === "Valid" ? "A+" : w.sslStatus === "Expiring Soon" ? "B" : "F"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* DNS Record Monitoring */}
      <div className="surface-card overflow-x-auto">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Globe className="h-4 w-4 text-cyan-500" /> Live DNS Records & Global Propagation — <span className="font-mono text-blue-500">{selectedDomain}</span>
          </h2>
          <span className="inline-flex items-center gap-1 text-xs text-emerald-500 font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5" /> Zero Unauthorized Changes
          </span>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Host</th>
              <th className="px-4 py-3">Value</th>
              <th className="px-4 py-3">TTL</th>
              <th className="px-4 py-3">Propagation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {DNS_RECORDS.map((r) => (
              <tr key={`${r.type}-${r.host}`}>
                <td className="px-4 py-3"><span className="rounded bg-blue-500/15 px-2 py-0.5 font-mono font-bold text-blue-500">{r.type}</span></td>
                <td className="px-4 py-3 font-mono">{r.host}</td>
                <td className="px-4 py-3 font-mono text-slate-500 dark:text-slate-300">{r.value}</td>
                <td className="px-4 py-3 font-mono">{r.ttl}</td>
                <td className="px-4 py-3 text-emerald-500 font-semibold">{r.propagation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
