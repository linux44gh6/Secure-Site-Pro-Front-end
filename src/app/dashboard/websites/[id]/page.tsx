"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Globe, Lock, RefreshCw, Shield, Zap } from "lucide-react";
import { SECURITY_FINDINGS, WEBSITES } from "@/lib/mock-data";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badges";

export default function WebsiteDetailPage() {
  const params = useParams();
  const site = WEBSITES.find((w) => w.id === params.id) || WEBSITES[0];
  const findings = SECURITY_FINDINGS.filter((f) => f.websiteId === site.id);
  const [tab, setTab] = useState<"overview" | "security" | "ssl" | "performance">("overview");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link href="/dashboard/websites" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-blue-500">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Websites
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold">{site.name}</h1>
            <StatusBadge status={site.status} />
          </div>
          <p className="font-mono text-xs text-slate-400">
            https://{site.domain} · Client: {site.client} · Last checked {site.lastChecked}
          </p>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500">
          <RefreshCw className="h-3.5 w-3.5" /> Run Instant Check
        </button>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        {(["overview", "security", "ssl", "performance"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize ${
              tab === t ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {t === "ssl" ? "SSL & DNS" : t}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="surface-card p-5">
            <p className="text-xs text-slate-500">Uptime (24h / 7d / 30d / 90d)</p>
            <p className="mt-1 text-2xl font-bold text-emerald-500">{site.uptime30d}%</p>
            <p className="mt-1 font-mono text-[11px] text-slate-400">
              {site.uptime24h}% · {site.uptime7d}% · {site.uptime90d}%
            </p>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs text-slate-500">Security Score</p>
            <p className="mt-1 text-2xl font-bold text-blue-500">{site.securityScore} / 100</p>
            <p className="mt-1 text-[11px] text-slate-400">{site.openFindings} open findings</p>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs text-slate-500">Performance & LCP</p>
            <p className="mt-1 text-2xl font-bold text-cyan-400">{site.performanceScore} / 100</p>
            <p className="mt-1 font-mono text-[11px] text-slate-400">
              LCP {site.lcp}s · INP {site.inp}ms · CLS {site.cls}
            </p>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs text-slate-500">SSL Certificate</p>
            <div className="mt-1.5">
              <StatusBadge status={site.sslStatus} />
            </div>
            <p className="mt-2 text-[11px] text-slate-400">
              {site.sslIssuer} · {site.sslExpiryDays}d left
            </p>
          </div>
        </div>
      )}

      {tab === "security" && (
        <div className="surface-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Shield className="h-4 w-4 text-blue-500" /> Security Findings ({findings.length})
            </h2>
            <Link href="/dashboard/vulnerabilities" className="text-xs text-blue-500 hover:underline">
              Launch Full OWASP Scan →
            </Link>
          </div>
          {findings.length === 0 ? (
            <div className="rounded-xl bg-emerald-500/10 p-6 text-center text-xs text-emerald-500">
              <CheckCircle2 className="h-6 w-6 mx-auto mb-2" /> No open security findings detected on this website.
            </div>
          ) : (
            <div className="space-y-3">
              {findings.map((f) => (
                <div key={f.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={f.severity} />
                      <span className="text-xs font-bold">{f.title}</span>
                    </div>
                    <StatusBadge status={f.status} />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{f.description}</p>
                  <div className="rounded-lg bg-slate-950 p-2.5 font-mono text-[11px] text-cyan-400">{f.evidence}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "ssl" && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="surface-card p-5 space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Lock className="h-4 w-4 text-emerald-500" /> SSL / TLS Configuration
            </h2>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between"><dt className="text-slate-500">Issuer</dt><dd className="font-medium">{site.sslIssuer}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Days Remaining</dt><dd className="font-mono font-bold">{site.sslExpiryDays} days</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">HTTPS Redirect</dt><dd className="text-emerald-500 font-semibold">Enforced (301)</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Certificate Chain</dt><dd className="text-emerald-500 font-semibold">Valid & Complete</dd></div>
            </dl>
          </div>
          <div className="surface-card p-5 space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Globe className="h-4 w-4 text-blue-500" /> Domain & DNS Monitoring
            </h2>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between"><dt className="text-slate-500">Domain Expiry</dt><dd className="font-mono">{site.domainExpiryDays} days</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Nameservers</dt><dd className="font-mono">ns1.cloudflare.com</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">DNSSEC</dt><dd className="text-emerald-500 font-semibold">Enabled</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">SPF / DMARC</dt><dd className="text-emerald-500 font-semibold">Configured</dd></div>
            </dl>
          </div>
        </div>
      )}

      {tab === "performance" && (
        <div className="surface-card p-5 space-y-4">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Zap className="h-4 w-4 text-cyan-500" /> Core Web Vitals
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Largest Contentful Paint (LCP)</p>
              <p className="mt-1 text-2xl font-bold text-emerald-500">{site.lcp}s</p>
              <p className="text-[11px] text-slate-400">Good threshold: ≤ 2.5s</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Interaction to Next Paint (INP)</p>
              <p className="mt-1 text-2xl font-bold text-cyan-400">{site.inp} ms</p>
              <p className="text-[11px] text-slate-400">Good threshold: ≤ 200ms</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Cumulative Layout Shift (CLS)</p>
              <p className="mt-1 text-2xl font-bold text-blue-500">{site.cls}</p>
              <p className="text-[11px] text-slate-400">Good threshold: ≤ 0.1</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
