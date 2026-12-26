"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  FileWarning,
  Globe,
  KeyRound,
  Loader2,
  Mail,
  Radar,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";

function analyzePasswordStrength(pw: string) {
  let pool = 0;
  const checks = {
    length: pw.length >= 12,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    digit: /[0-9]/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
  };
  if (checks.lower) pool += 26;
  if (checks.upper) pool += 26;
  if (checks.digit) pool += 10;
  if (checks.symbol) pool += 33;
  const entropy = pw.length && pool ? Math.round(pw.length * Math.log2(pool)) : 0;
  const score = Math.min(100, Math.round((entropy / 80) * 100));
  const label =
    score >= 80 ? "Strong" : score >= 55 ? "Moderate" : score >= 30 ? "Weak" : "Very Weak";
  return { entropy, score, label, checks };
}

export default function DarkWebMonitorPage() {
  const { workspace } = useApp();

  // 0. Verified Domain Continuous Breach Watch
  const [verifiedCount, setVerifiedCount] = useState<number>(0);
  const [runningWatch, setRunningWatch] = useState(false);
  const [watchError, setWatchError] = useState<string | null>(null);
  const [watchResult, setWatchResult] = useState<{
    schedule: string;
    checkedDomains: number;
    newAlertsTriggered: number;
    results: { domain: string; breachCount: number; newIncidents: number; status: string }[];
  } | null>(null);

  const loadVerifiedCount = useCallback(async () => {
    const res = await backendApi.getWebsites(workspace.id);
    if (res.ok) {
      setVerifiedCount((res.data.websites || []).filter((w) => w.verified).length);
    }
  }, [workspace.id]);

  useEffect(() => {
    loadVerifiedCount();
  }, [loadVerifiedCount]);

  const handleRunWatch = async () => {
    setRunningWatch(true);
    setWatchError(null);
    const res = await backendApi.runVerifiedBreachWatch(workspace.id);
    setRunningWatch(false);
    if (!res.ok) {
      setWatchError(res.error);
      return;
    }
    setWatchResult(res.data);
  };

  // 1. Free HIBP Pwned Passwords (k-Anonymity) + Local Strength Analysis
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checkingPw, setCheckingPw] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwResult, setPwResult] = useState<{
    source: string;
    prefixSent: string;
    leaked: boolean;
    occurrences: number;
    checkedAt: string;
  } | null>(null);

  // 2. Bulk Email Breach Checker (XposedOrNot Free API)
  const [emailsInput, setEmailsInput] = useState("");
  const [checkingEmails, setCheckingEmails] = useState(false);
  const [emailResults, setEmailResults] = useState<
    {
      email: string;
      ok: boolean;
      breached?: boolean;
      breaches?: string[];
      breachDetails?: {
        name: string;
        date: string;
        exposedData: string;
        industry: string | null;
        domain: string | null;
        details: string | null;
      }[];
      error?: string;
    }[]
  >([]);

  // 2. Domain Public Data Breach Lookup (HIBP Free Catalog)
  const [breachDomain, setBreachDomain] = useState("");
  const [checkingBreachDomain, setCheckingBreachDomain] = useState(false);
  const [breachDomainError, setBreachDomainError] = useState<string | null>(null);
  const [breachDomainResult, setBreachDomainResult] = useState<{
    source: string;
    domain: string;
    breached: boolean;
    breachCount: number;
    totalExposedRecords: number;
    breaches: {
      name: string;
      domain: string;
      breachDate: string;
      pwnCount: number;
      dataClasses: string[];
      isVerified: boolean;
      isSensitive: boolean;
    }[];
    note: string;
  } | null>(null);

  // 3. Domain Exposed Secrets & Backup File Scanner
  const [domainInput, setDomainInput] = useState("");
  const [scanningDomain, setScanningDomain] = useState(false);
  const [domainError, setDomainError] = useState<string | null>(null);
  const [domainResult, setDomainResult] = useState<{
    domain: string;
    riskLevel: string;
    exposedCount: number;
    totalPathsChecked: number;
    checks: {
      path: string;
      label: string;
      severity: string;
      statusCode: number;
      contentType: string;
      exposed: boolean;
      present?: boolean;
    }[];
  } | null>(null);

  const strength = useMemo(() => analyzePasswordStrength(password), [password]);

  const handleCheckPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setCheckingPw(true);
    setPwError(null);
    setPwResult(null);
    const res = await backendApi.checkPasswordLeak(password);
    setCheckingPw(false);
    if (!res.ok) {
      setPwError(res.error);
      return;
    }
    setPwResult(res.data);
  };

  const handleCheckEmails = async (e: React.FormEvent) => {
    e.preventDefault();
    const list = Array.from(
      new Set(
        emailsInput
          .split(/[\n,;]+/)
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean)
      )
    ).slice(0, 10);
    if (list.length === 0) return;

    setCheckingEmails(true);
    setEmailResults([]);
    const out: {
      email: string;
      ok: boolean;
      breached?: boolean;
      breaches?: string[];
      breachDetails?: {
        name: string;
        date: string;
        exposedData: string;
        industry: string | null;
        domain: string | null;
        details: string | null;
      }[];
      error?: string;
    }[] = [];
    for (const em of list) {
      const res = await backendApi.checkEmailBreach(em);
      if (res.ok) {
        out.push({
          email: em,
          ok: true,
          breached: res.data.breached,
          breaches: res.data.breaches,
          breachDetails: res.data.breachDetails || [],
        });
      } else {
        out.push({ email: em, ok: false, error: res.error });
      }
    }
    setEmailResults(out);
    setCheckingEmails(false);
  };

  const handleCheckDomainBreaches = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!breachDomain.trim()) return;
    setCheckingBreachDomain(true);
    setBreachDomainError(null);
    setBreachDomainResult(null);
    const res = await backendApi.checkDomainBreaches(breachDomain.trim());
    setCheckingBreachDomain(false);
    if (!res.ok) {
      setBreachDomainError(res.error);
      return;
    }
    setBreachDomainResult(res.data);
  };

  const handleScanDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainInput.trim()) return;
    const normalized = `https://${domainInput.trim().replace(/^(https?:\/\/)+/i, "")}`;
    setScanningDomain(true);
    setDomainError(null);
    setDomainResult(null);
    const res = await backendApi.scanDomainExposure(normalized);
    setScanningDomain(false);
    if (!res.ok) {
      setDomainError(res.error);
      return;
    }
    setDomainResult(res.data);
  };

  return (
    <div className="space-y-6 animate-fade-up max-w-5xl">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <EyeOff className="h-5 w-5 text-red-500" /> Dark Web & Exposure Intelligence
          </h1>
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
            100% Free Live Security Checks
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Password leak & entropy audit (HIBP k-Anonymity), bulk email breach lookup (XposedOrNot), and live exposed secrets/backup scanner.
        </p>
      </div>

      {/* 0. Continuous Verified-Domain Breach Watch */}
      <div className="surface-card p-6 space-y-4 border-emerald-500/25">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Radar className="h-4 w-4 text-emerald-500" /> Continuous Verified-Domain Breach Watch
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Automatically checks all DNS-verified domains every <strong className="text-slate-300">6 hours</strong>. If a new breach is detected, creates a Critical Incident & sends Telegram/Webhook alerts immediately.
            </p>
          </div>
          <button
            onClick={handleRunWatch}
            disabled={runningWatch}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            {runningWatch ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Radar className="h-3.5 w-3.5" />}
            {runningWatch ? "Checking Verified Domains..." : `Run Watch Now (${verifiedCount} Verified)`}
          </button>
        </div>

        {watchError && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
            {watchError}
          </div>
        )}

        {watchResult && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-emerald-400">
              <span>
                Checked {watchResult.checkedDomains} verified domain(s) · {watchResult.newAlertsTriggered} new alert(s) triggered
              </span>
              <span className="font-mono text-[10px] opacity-80">{watchResult.schedule}</span>
            </div>
            {watchResult.results.length === 0 ? (
              <p className="text-slate-400">
                No verified domains yet. Verify domain ownership via DNS TXT on /dashboard/websites to enable automatic 24/7 breach watch.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {watchResult.results.map((r) => (
                  <div
                    key={r.domain}
                    className="rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2 flex items-center justify-between"
                  >
                    <span className="font-mono text-cyan-400">{r.domain}</span>
                    <span className={r.breachCount > 0 ? "text-red-400 font-bold" : "text-emerald-500 font-semibold"}>
                      {r.status !== "checked" ? r.status : `${r.breachCount} breach(es) · ${r.newIncidents} new alert`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 1. Password Leak + Strength Meter */}
      <div className="surface-card p-6 space-y-4">
        <div>
          <h2 className="text-sm font-bold flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-cyan-400" /> Password Leak & Strength Checker (HIBP k-Anonymity)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Hashed locally with SHA-1; only the first 5 characters are sent to Have I Been Pwned.
          </p>
        </div>

        <form onSubmit={handleCheckPassword} className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter a password to check leak count & strength..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent pl-3.5 pr-10 py-2.5 text-xs outline-none focus:border-cyan-500"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              title={showPassword ? "Hide password" : "Show password"}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400 transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <button
            type="submit"
            disabled={checkingPw}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
          >
            {checkingPw ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
            Check Leak & Strength
          </button>
        </form>

        {/* Real-time Strength Bar */}
        {password.length > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold">
                Strength: <span className={strength.score >= 80 ? "text-emerald-500" : strength.score >= 55 ? "text-amber-500" : "text-red-400"}>{strength.label}</span>
              </span>
              <span className="font-mono text-[11px] text-slate-400">{strength.entropy} bits entropy</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  strength.score >= 80 ? "bg-emerald-500" : strength.score >= 55 ? "bg-amber-500" : "bg-red-500"
                }`}
                style={{ width: `${strength.score}%` }}
              />
            </div>
            <div className="flex flex-wrap gap-2 text-[10px]">
              {[
                { ok: strength.checks.length, label: "12+ chars" },
                { ok: strength.checks.upper, label: "Uppercase" },
                { ok: strength.checks.lower, label: "Lowercase" },
                { ok: strength.checks.digit, label: "Number" },
                { ok: strength.checks.symbol, label: "Symbol" },
              ].map((c) => (
                <span
                  key={c.label}
                  className={`rounded px-2 py-0.5 font-medium ${
                    c.ok ? "bg-emerald-500/15 text-emerald-500" : "bg-slate-200 dark:bg-slate-800 text-slate-400"
                  }`}
                >
                  {c.ok ? "✓" : "○"} {c.label}
                </span>
              ))}
            </div>
          </div>
        )}

        {pwError && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 flex items-center gap-2 text-xs text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{pwError}</span>
          </div>
        )}

        {pwResult && (
          <div
            className={`rounded-xl border p-4 space-y-1.5 text-xs ${
              pwResult.leaked
                ? "border-red-500/30 bg-red-500/10 text-red-400"
                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {pwResult.leaked ? <ShieldAlert className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
              {pwResult.leaked
                ? `LEAKED! Found ${pwResult.occurrences.toLocaleString()} times in known data breaches.`
                : "Safe! Not found in any known HIBP data breaches."}
            </div>
            <p className="font-mono text-[11px] opacity-80">
              Source: {pwResult.source} · SHA-1 prefix sent: {pwResult.prefixSent}***
            </p>
          </div>
        )}
      </div>

      {/* 1.5. Domain Public Data Breach Lookup (HIBP Free) */}
      <div className="surface-card p-6 space-y-4">
        <div>
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Globe className="h-4 w-4 text-red-400" /> Domain Public Breach & Leaked Records Lookup
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter a domain name (e.g. <span className="font-mono">adobe.com</span>, <span className="font-mono">linkedin.com</span>, <span className="font-mono">dropbox.com</span>) to see total leaked records, breach dates & exposed data types.
          </p>
        </div>

        <form onSubmit={handleCheckDomainBreaches} className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={breachDomain}
              onChange={(e) => setBreachDomain(e.target.value)}
              placeholder="adobe.com"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent pl-9 pr-3.5 py-2.5 text-xs font-mono outline-none focus:border-red-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={checkingBreachDomain}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-60"
          >
            {checkingBreachDomain ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <EyeOff className="h-3.5 w-3.5" />}
            Check Domain Breaches
          </button>
        </form>

        {breachDomainError && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 flex items-center gap-2 text-xs text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{breachDomainError}</span>
          </div>
        )}

        {breachDomainResult && (
          <div className="space-y-3">
            <div
              className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-2 text-xs ${
                breachDomainResult.breached
                  ? "border-red-500/30 bg-red-500/10 text-red-400"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                {breachDomainResult.breached ? <ShieldAlert className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                {breachDomainResult.breached
                  ? `${breachDomainResult.domain}: ${breachDomainResult.breachCount} breach(es) · ${breachDomainResult.totalExposedRecords.toLocaleString()} total exposed records!`
                  : `${breachDomainResult.domain}: 0 public domain breaches recorded in HIBP.`}
              </div>
              <span className="font-mono text-[10px] opacity-80">{breachDomainResult.source}</span>
            </div>

            {breachDomainResult.breaches.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {breachDomainResult.breaches.map((b) => (
                  <div
                    key={`${b.name}-${b.breachDate}`}
                    className="rounded-xl border border-red-500/25 bg-slate-950/60 p-4 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-red-300">{b.name}</span>
                      <span className="font-mono text-[11px] text-cyan-400">{b.breachDate}</span>
                    </div>
                    <p className="font-mono text-[11px] text-amber-400">
                      {b.pwnCount.toLocaleString()} exposed accounts/records
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {b.dataClasses.map((dc) => (
                        <span
                          key={dc}
                          className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300"
                        >
                          {dc}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <p className="text-[11px] text-slate-500">{breachDomainResult.note}</p>
          </div>
        )}
      </div>

      {/* 2. Exposed Secrets & Backup File Scanner */}
      <div className="surface-card p-6 space-y-4">
        <div>
          <h2 className="text-sm font-bold flex items-center gap-2">
            <FileWarning className="h-4 w-4 text-amber-500" /> Exposed Secrets & Backup File Scanner
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Probes a public website for accidentally exposed <code>.env</code>, <code>.git/config</code>, SQL dumps, and config backups.
          </p>
        </div>

        <form onSubmit={handleScanDomain} className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="example.com"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent pl-9 pr-3.5 py-2.5 text-xs font-mono outline-none focus:border-amber-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={scanningDomain}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-amber-500 disabled:opacity-60"
          >
            {scanningDomain ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileWarning className="h-3.5 w-3.5" />}
            Scan Exposed Files
          </button>
        </form>

        {domainError && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 flex items-center gap-2 text-xs text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{domainError}</span>
          </div>
        )}

        {domainResult && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold">
                Scan Result for <span className="font-mono text-cyan-400">{domainResult.domain}</span>
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  domainResult.exposedCount > 0
                    ? "bg-red-500/15 text-red-400"
                    : "bg-emerald-500/15 text-emerald-500"
                }`}
              >
                {domainResult.riskLevel} ({domainResult.exposedCount} exposed / {domainResult.totalPathsChecked} checked)
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              {domainResult.checks.map((c) => (
                <div
                  key={c.path}
                  className={`rounded-xl border p-3 space-y-1 ${
                    c.exposed
                      ? "border-red-500/40 bg-red-500/10"
                      : c.severity === "Info" && c.present
                      ? "border-cyan-500/30 bg-cyan-500/5"
                      : "border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[11px]">{c.path}</span>
                    <span
                      className={`text-[10px] font-bold ${
                        c.exposed ? "text-red-400" : c.severity === "Info" && c.present ? "text-cyan-400" : "text-emerald-500"
                      }`}
                    >
                      {c.exposed ? "EXPOSED" : c.severity === "Info" ? (c.present ? "Found" : "Not Set") : `Safe (${c.statusCode || "Err"})`}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{c.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. Bulk Email Breach Checker */}
      <div className="surface-card p-6 space-y-4">
        <div>
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Mail className="h-4 w-4 text-blue-500" /> Bulk Email Data Breach Checker (XposedOrNot Free API)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter up to 10 emails (comma or newline separated) to check public historical data breaches.
          </p>
        </div>

        <form onSubmit={handleCheckEmails} className="space-y-3">
          <textarea
            rows={3}
            value={emailsInput}
            onChange={(e) => setEmailsInput(e.target.value)}
            placeholder={"admin@example.com\nbilling@example.com"}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent p-3 text-xs font-mono outline-none focus:border-blue-500"
            required
          />
          <button
            type="submit"
            disabled={checkingEmails}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-60"
          >
            {checkingEmails ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <EyeOff className="h-3.5 w-3.5" />}
            {checkingEmails ? "Checking Emails..." : "Check Emails"}
          </button>
        </form>

        {emailResults.length > 0 && (
          <div className="space-y-2">
            {emailResults.map((r) => (
              <div
                key={r.email}
                className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                  !r.ok
                    ? "border-red-500/30 bg-red-500/10 text-red-400"
                    : r.breached
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
                    : "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                  <span className="font-mono">{r.email}</span>
                  <span>
                    {!r.ok
                      ? `Error: ${r.error}`
                      : r.breached
                      ? `${r.breaches?.length || 0} breach(es) found`
                      : "Clean — 0 breaches"}
                  </span>
                </div>
                {r.breachDetails && r.breachDetails.length > 0 ? (
                  <div className="grid gap-2 pt-2 sm:grid-cols-2">
                    {r.breachDetails.map((d) => (
                      <div
                        key={d.name}
                        className="rounded-lg bg-slate-950/70 border border-amber-500/25 p-3 space-y-1 text-[11px]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-amber-300">{d.name}</span>
                          <span className="font-mono text-cyan-400 shrink-0">{d.date}</span>
                        </div>
                        <p className="text-slate-300">
                          <span className="text-slate-500">Exposed:</span> {d.exposedData}
                        </p>
                        {d.industry && (
                          <p className="text-slate-400">
                            <span className="text-slate-500">Industry:</span> {d.industry}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  r.breaches &&
                  r.breaches.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {r.breaches.map((b) => (
                        <span
                          key={b}
                          className="rounded-md bg-slate-950/70 border border-amber-500/30 px-2 py-0.5 font-mono text-[11px]"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  )
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
