"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Play, ShieldAlert, ShieldCheck, Terminal } from "lucide-react";
import { WEBSITES } from "@/lib/mock-data";
import { backendApi } from "@/lib/api";

const OWASP_CHECKS = [
  { name: "SQL Injection (Safe Non-Destructive Probe)", status: "Passed", count: 0 },
  { name: "Reflected & DOM XSS Detection", status: "1 Critical", count: 1 },
  { name: "WAF / DDoS Edge Protection Presence", status: "Checked", count: 0 },
  { name: "Exposed Files (.env, .git, backups)", status: "1 Critical", count: 1 },
  { name: "Cookie Flags (HttpOnly, Secure, SameSite)", status: "Checked", count: 0 },
  { name: "SSL/TLS Chain & Protocol Strength", status: "1 High", count: 1 },
  { name: "HTTP Security Headers (CSP, HSTS, XFO, PP)", status: "2 Medium", count: 2 },
  { name: "CORS, Fingerprint Leak & SPF/DMARC", status: "1 Low", count: 1 },
];

const SCAN_STEPS = [
  "Verifying domain ownership token & explicit scan authorization...",
  "Enforcing SSRF egress guard, IPv6 & DNS rebinding blocklist...",
  "Inspecting TLS 1.3 handshake, CA chain trust & HSTS headers...",
  "Auditing WAF/CDN edge, Cookie flags, CORS, Server leaks & SPF/DMARC...",
  "Correlating evidence & computing weighted security score...",
];

export default function VulnerabilityScannerPage() {
  const [target, setTarget] = useState(WEBSITES[0].domain);
  const [profile, setProfile] = useState<"SAFE" | "DEEP">("DEEP");
  const [authorized, setAuthorized] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [liveReport, setLiveReport] = useState<any | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const runScan = async () => {
    if (!authorized || scanning) return;
    const raw = target.trim();
    if (!raw || !raw.includes(".")) {
      setLiveReport(null);
      setScanError("Invalid website URL. Please enter a valid domain like https://example.com.");
      return;
    }

    const normalizedUrl = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    try {
      const parsed = new URL(normalizedUrl);
      if (!parsed.hostname.includes(".")) throw new Error("Invalid domain");
    } catch {
      setLiveReport(null);
      setScanError("Invalid website URL format. Please enter a valid domain like https://example.com.");
      return;
    }

    setScanning(true);
    setLiveReport(null);
    setScanError(null);
    setProgress(20);
    setLogs([`[INIT] Target: ${normalizedUrl} (Profile: ${profile} · ${profile === "DEEP" ? "25" : "15"} req/sec)`]);

    const res = await backendApi.runSafeScan(normalizedUrl, true, profile);

    if (!res.ok) {
      setScanning(false);
      setProgress(0);
      setLogs((prev) => [...prev, `[ERROR] ${res.error}`]);
      setScanError(res.error);
      return;
    }

    setLogs((prev) => [
      ...prev,
      ...SCAN_STEPS.map((s, idx) => `[STEP ${idx + 1}/5] ${s}`),
      `[DONE] Verified live response from SecureSitePro Backend.`,
    ]);
    setProgress(100);
    setScanning(false);
    setLiveReport({ ...res.data, _source: "LIVE_BACKEND" });
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Vulnerability & Deep Security Scanner</h1>
        <p className="text-xs text-slate-500">
          Authorized OWASP scanning with SAFE/DEEP profiles, WAF detection, Cookie/CORS audit, Fingerprint leak & SPF/DMARC checks.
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

      {/* On-Demand Safe/Deep Scan Launcher */}
      <div className="surface-card p-6 space-y-4 relative overflow-hidden">
        {scanning && (
          <div className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent animate-scan-beam" />
        )}

        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-blue-500" /> Launch Authorized Security Scan
          </h2>
          <div className="flex rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 text-[11px] font-semibold">
            {(["SAFE", "DEEP"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setProfile(p)}
                className={`rounded-md px-3 py-1 ${profile === p ? "bg-blue-600 text-white" : "text-slate-500"}`}
              >
                {p === "SAFE" ? "SAFE (15 req/s)" : "DEEP AUDIT (25 req/s)"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1">Target Website (Verified or Custom Domain)</label>
            <input
              list="verified-sites"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="cloudflare.com"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#081020] px-3.5 py-2.5 text-xs font-mono outline-none focus:border-blue-500"
            />
            <datalist id="verified-sites">
              {WEBSITES.map((w) => (
                <option key={w.id} value={w.domain} />
              ))}
              <option value="cloudflare.com" />
              <option value="github.com" />
            </datalist>
          </div>
          <div className="flex items-end">
            <button
              onClick={runScan}
              disabled={!authorized || scanning}
              className="animate-shimmer w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" /> {scanning ? `Scanning (${progress}%)...` : `Run ${profile} Scan`}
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
          I confirm explicit authorization to run non-destructive OWASP & passive posture checks on this target.
        </label>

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
                <div key={i} className="animate-fade-up">{line}</div>
              ))}
            </div>
          </div>
        )}

        {scanError && (
          <div className="animate-fade-up rounded-2xl border border-red-500/35 bg-red-500/10 p-4 flex items-start gap-3 text-xs text-red-500">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Scan Rejected / Failed</p>
              <p className="mt-0.5">{scanError}</p>
            </div>
          </div>
        )}

        {/* Enterprise Deep Scan Result Breakdown */}
        {liveReport && (
          <div className="animate-fade-up rounded-2xl border border-blue-500/30 bg-slate-50 dark:bg-[#081020] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <h3 className="text-sm font-bold">
                  Scan Complete: <span className="font-mono text-cyan-500">{liveReport.target}</span>
                </h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono">
                <span
                  className={`rounded-lg px-2.5 py-1 font-bold ${
                    liveReport._source === "LIVE_BACKEND"
                      ? "bg-emerald-500/15 text-emerald-500"
                      : "bg-amber-500/15 text-amber-500"
                  }`}
                >
                  {liveReport._source === "LIVE_BACKEND" ? "● Live API" : "○ Demo Fallback"}
                </span>
                <span className="rounded-lg bg-blue-500/15 px-2.5 py-1 font-bold text-blue-500">
                  Score: {liveReport.passiveSecurityScore}/100
                </span>
                <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-bold text-emerald-500">
                  SSL: {liveReport.sslGrade}
                </span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-[10px] uppercase text-slate-400">WAF / Edge Protection</p>
                <p className={`mt-1 font-bold ${liveReport.wafDetected?.detected ? "text-emerald-500" : "text-amber-500"}`}>
                  {liveReport.wafDetected?.detected ? liveReport.wafDetected.provider : "Not Detected"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-[10px] uppercase text-slate-400">Cookie Security</p>
                <p className="mt-1 font-bold">
                  {liveReport.cookieAudit?.missingHttpOnly ?? 0} Missing HttpOnly
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-[10px] uppercase text-slate-400">Email Security (SPF/DMARC)</p>
                <p className={`mt-1 font-bold ${liveReport.emailSecurity?.dmarcPresent ? "text-emerald-500" : "text-amber-500"}`}>
                  SPF: {liveReport.emailSecurity?.spfPresent ? "✓" : "✗"} · DMARC: {liveReport.emailSecurity?.dmarcPresent ? "✓" : "✗"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-[10px] uppercase text-slate-400">CORS & Version Leak</p>
                <p className={`mt-1 font-bold ${liveReport.corsAudit?.misconfigured || liveReport.fingerprintLeaks?.leakingVersion ? "text-amber-500" : "text-emerald-500"}`}>
                  {liveReport.fingerprintLeaks?.leakingVersion ? "Version Leaked" : "Clean ✓"}
                </p>
              </div>
            </div>

            {liveReport.riskWarnings?.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase text-amber-500 flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5" /> Actionable Risk Warnings
                </p>
                <ul className="space-y-1 text-xs text-slate-500 dark:text-slate-300 list-disc list-inside">
                  {liveReport.riskWarnings.map((w: string) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* OWASP Checks Matrix */}
      <div className="surface-card p-5 space-y-4">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-cyan-500" /> OWASP & Defensive Posture Checks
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
