"use client";

import React, { useState } from "react";
import { CheckCircle2, Play, ShieldAlert, ShieldCheck, Terminal } from "lucide-react";
import { WEBSITES } from "@/lib/mock-data";

const OWASP_CHECKS = [
  { name: "SQL Injection (Safe Non-Destructive Probe)", status: "Passed", count: 0 },
  { name: "Reflected & DOM XSS Detection", status: "1 Critical", count: 1 },
  { name: "CSRF Token & SameSite Cookie Policy", status: "Passed", count: 0 },
  { name: "Exposed Files (.env, .git, backups)", status: "1 Critical", count: 1 },
  { name: "Authentication & Session Misconfiguration", status: "Passed", count: 0 },
  { name: "SSL/TLS Cipher & Protocol Strength", status: "1 High", count: 1 },
  { name: "HTTP Security Headers (CSP, HSTS, XFO)", status: "2 Medium", count: 2 },
  { name: "Outdated CMS / Server Fingerprint Indicators", status: "1 Low", count: 1 },
];

const SCAN_STEPS = [
  "Verifying domain ownership token & explicit scan authorization...",
  "Enforcing SSRF egress guard & private IP blocklist...",
  "Inspecting TLS 1.3 handshake, certificate chain & HSTS headers...",
  "Running rate-limited OWASP non-destructive XSS / SQLi / exposed file probes...",
  "Correlating evidence & computing confidence scores...",
];

export default function VulnerabilityScannerPage() {
  const [target, setTarget] = useState(WEBSITES[0].domain);
  const [authorized, setAuthorized] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [lastScanMsg, setLastScanMsg] = useState<string | null>(null);

  const runScan = () => {
    if (!authorized || scanning) return;
    setScanning(true);
    setLastScanMsg(null);
    setProgress(10);
    setLogs([`[INIT] Target: https://${target} (Safe Policy · 15 req/sec)`]);

    SCAN_STEPS.forEach((step, idx) => {
      setTimeout(() => {
        setLogs((prev) => [...prev, `[STEP ${idx + 1}/5] ${step}`]);
        setProgress(Math.min(100, (idx + 1) * 20));
        if (idx === SCAN_STEPS.length - 1) {
          setTimeout(() => {
            setScanning(false);
            setLastScanMsg(`Safe OWASP scan completed for ${target} — 0 new critical vulnerabilities detected.`);
          }, 350);
        }
      }, (idx + 1) * 420);
    });
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Vulnerability Scanner</h1>
        <p className="text-xs text-slate-500">
          Authorized, rate-limited OWASP security scanning with SSRF protection and actionable fix recommendations.
        </p>
      </div>

      {/* Severity Classification Bar */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
        {[
          { label: "Critical", count: 2, cls: "border-red-500/30 bg-red-500/10 text-red-500" },
          { label: "High", count: 2, cls: "border-orange-500/30 bg-orange-500/10 text-orange-500" },
          { label: "Medium", count: 4, cls: "border-amber-500/30 bg-amber-500/10 text-amber-500" },
          { label: "Low", count: 6, cls: "border-blue-500/30 bg-blue-500/10 text-blue-500" },
          { label: "Informational", count: 11, cls: "border-slate-500/30 bg-slate-500/10 text-slate-400" },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl border p-4 transition-transform hover:-translate-y-0.5 ${s.cls}`}>
            <p className="text-[11px] font-semibold uppercase">{s.label}</p>
            <p className="mt-1 text-2xl font-extrabold">{s.count}</p>
          </div>
        ))}
      </div>

      {/* On-Demand Safe Scan Launcher */}
      <div className="surface-card p-6 space-y-4 relative overflow-hidden">
        {scanning && (
          <div className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent animate-scan-beam" />
        )}

        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-blue-500" /> Launch On-Demand Safe Scan
          </h2>
          <span className="text-[11px] font-mono text-emerald-500">Rate Limit: 15 req/sec · Safe Policy Active</span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1">Verified Target Website</label>
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#081020] px-3.5 py-2.5 text-xs font-mono outline-none"
            >
              {WEBSITES.map((w) => (
                <option key={w.id} value={w.domain}>
                  {w.name} ({w.domain}) — Verified ✓
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={runScan}
              disabled={!authorized || scanning}
              className="animate-shimmer w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" /> {scanning ? `Scanning (${progress}%)...` : "Start Vulnerability Scan"}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
          <input
            type="checkbox"
            checked={authorized}
            onChange={(e) => setAuthorized(e.target.checked)}
            className="rounded border-slate-600"
          />
          I confirm explicit authorization to run non-destructive OWASP checks on this verified domain.
        </label>

        {/* Live Animated Progress & Terminal Log */}
        {logs.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-[11px] text-cyan-400 space-y-1">
              <div className="flex items-center gap-1.5 text-slate-500 mb-1.5">
                <Terminal className="h-3.5 w-3.5" /> Live Scanner Worker Output
              </div>
              {logs.map((line, i) => (
                <div key={i} className="animate-fade-up">
                  {line}
                </div>
              ))}
            </div>
          </div>
        )}

        {lastScanMsg && (
          <div className="animate-fade-up flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-500">
            <CheckCircle2 className="h-4 w-4" /> {lastScanMsg}
          </div>
        )}
      </div>

      {/* OWASP Checks Matrix */}
      <div className="surface-card p-5 space-y-4">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-cyan-500" /> OWASP & Security Policy Checks
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {OWASP_CHECKS.map((chk) => (
            <div
              key={chk.name}
              className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs hover:border-blue-500/40 transition-colors"
            >
              <span className="font-medium">{chk.name}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  chk.count === 0
                    ? "bg-emerald-500/15 text-emerald-500"
                    : chk.status.includes("Critical")
                    ? "bg-red-500/15 text-red-500"
                    : "bg-amber-500/15 text-amber-500"
                }`}
              >
                {chk.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
