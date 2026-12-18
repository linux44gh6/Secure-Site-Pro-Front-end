"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, ClipboardCheck, Download } from "lucide-react";

const FRAMEWORKS = [
  { id: "gdpr", name: "GDPR Privacy & Security", score: 88, passed: 15, total: 17 },
  { id: "soc2", name: "SOC 2 Type II Readiness", score: 81, passed: 21, total: 26 },
  { id: "iso", name: "ISO 27001 Controls", score: 76, passed: 19, total: 25 },
  { id: "pci", name: "PCI-DSS v4.0 Web Security", score: 84, passed: 16, total: 19 },
];

const CONTROLS = [
  { code: "CC6.1", title: "TLS 1.2 / 1.3 Enforced Across All Production Endpoints", source: "SSL Monitor", passed: true },
  { code: "CC6.2", title: "Two-Factor Authentication (2FA) Required for Workspace Admins", source: "Identity & Auth", passed: true },
  { code: "CC7.1", title: "Continuous Vulnerability Scanning & Remediation Tracking", source: "OWASP Scanner", passed: true },
  { code: "CC7.2", title: "Immutable Audit Logs with 365-Day Retention", source: "Audit Engine", passed: true },
  { code: "A1.2", title: "Automated Daily Encrypted Backups & Verified Recovery", source: "Backup Monitor", passed: false },
  { code: "CC6.7", title: "HTTP Security Headers (CSP & HSTS) Enforced on 100% of Domains", source: "Security Center", passed: false },
];

export default function ComplianceHubPage() {
  const [activeFw, setActiveFw] = useState("gdpr");
  const [exported, setExported] = useState(false);

  const selected = FRAMEWORKS.find((f) => f.id === activeFw) || FRAMEWORKS[0];

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-blue-500" /> Compliance Readiness Hub
          </h1>
          <p className="text-xs text-slate-500">
            Auto-map live security telemetry, SSL, 2FA, backups, and audit logs to GDPR, SOC 2, ISO 27001, and PCI-DSS readiness.
          </p>
        </div>
        <button
          onClick={() => {
            setExported(true);
            setTimeout(() => setExported(false), 2500);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <Download className="h-3.5 w-3.5" />
          {exported ? "Auditor Evidence Pack Exported ✓" : "Export Auditor Evidence Pack"}
        </button>
      </div>

      {/* Framework Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FRAMEWORKS.map((fw) => (
          <button
            key={fw.id}
            onClick={() => setActiveFw(fw.id)}
            className={`surface-card p-5 text-left space-y-3 transition-all ${
              activeFw === fw.id ? "border-blue-500 ring-1 ring-blue-500/40" : "hover:border-blue-500/30"
            }`}
          >
            <p className="text-xs font-bold">{fw.name}</p>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-extrabold text-cyan-400">{fw.score}%</span>
              <span className="text-[11px] text-slate-400 font-mono">
                {fw.passed}/{fw.total} controls
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" style={{ width: `${fw.score}%` }} />
            </div>
          </button>
        ))}
      </div>

      {/* Auto-Mapped Controls Table */}
      <div className="surface-card overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold">Auto-Mapped Controls — {selected.name}</h2>
          <span className="text-[11px] text-slate-400">Readiness tracker (not a formal certification)</span>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {CONTROLS.map((c) => (
            <div key={c.code} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="rounded bg-blue-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-500">
                  {c.code}
                </span>
                <div>
                  <p className="font-semibold">{c.title}</p>
                  <p className="text-[11px] text-slate-400">Automated Evidence Source: {c.source}</p>
                </div>
              </div>
              {c.passed ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Passing
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-500">
                  <AlertTriangle className="h-3.5 w-3.5" /> Action Needed
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
