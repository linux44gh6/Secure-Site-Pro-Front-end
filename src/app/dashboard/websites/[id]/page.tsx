"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Loader2,
  Lock,
  RefreshCw,
  Shield,
  XCircle,
} from "lucide-react";
import { backendApi, type LiveWebsite } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badges";

export default function WebsiteDetailPage() {
  const params = useParams();
  const { workspace } = useApp();
  const siteId = String(params.id || "");

  const [site, setSite] = useState<LiveWebsite | null>(null);
  const [findings, setFindings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [tab, setTab] = useState<"overview" | "security" | "ssl" | "verify">("overview");
  const [verifyMethod, setVerifyMethod] = useState<"dns" | "file">("dns");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const downloadVerifyFile = (token: string) => {
    const blob = new Blob([token], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "securesitepro-verify.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadSite = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getWebsiteById(siteId, workspace.id);
    if (!res.ok) {
      setSite(null);
      setError(res.error);
    } else {
      setSite(res.data.website);
      setFindings(res.data.findings || []);
    }
    setLoading(false);
  }, [siteId, workspace.id]);

  useEffect(() => {
    if (siteId) loadSite();
  }, [siteId, loadSite]);

  const handleInstantCheck = async () => {
    if (!site) return;
    setChecking(true);
    setBanner(null);
    const res = await backendApi.checkWebsite(site.id, workspace.id);
    setChecking(false);
    if (!res.ok) {
      setBanner({ type: "error", text: res.error });
      return;
    }
    setSite(res.data.website);
    setBanner({
      type: "success",
      text: `Live probe refreshed: HTTP ${res.data.website.statusCode} · ${res.data.website.responseTimeMs}ms · Security ${res.data.website.securityScore}/100`,
    });
  };

  const handleVerifyOwnership = async () => {
    if (!site) return;
    setVerifying(true);
    setBanner(null);
    const res = await backendApi.verifyWebsite(site.id, workspace.id);
    setVerifying(false);
    if (!res.ok) {
      setBanner({ type: "error", text: res.error });
      return;
    }
    setSite((prev) => (prev ? { ...prev, verified: res.data.verified } : prev));
    setBanner({
      type: res.data.verified ? "success" : "error",
      text: res.data.message,
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-xs text-slate-400 gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
        <p>Loading live website telemetry...</p>
      </div>
    );
  }

  if (error || !site) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/websites" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-blue-500">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Websites
        </Link>
        <div className="surface-card p-8 text-center space-y-3">
          <AlertCircle className="h-8 w-8 text-red-500 mx-auto" />
          <h2 className="text-base font-bold">Website Not Available</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {error || "This website could not be found in the current workspace."}
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <button
              onClick={loadSite}
              className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs font-semibold hover:border-blue-500"
            >
              Retry
            </button>
            <Link
              href="/dashboard/websites"
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Go to Websites
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const headerEntries = Object.entries(site.securityHeaders || {});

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
            {site.verified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
                <CheckCircle2 className="h-3 w-3" /> Verified Owner
              </span>
            ) : (
              <span className="rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400">
                Ownership Unverified
              </span>
            )}
          </div>
          <p className="font-mono text-xs text-slate-400">
            {site.url} · {site.category} · {site.environment} · HTTP {site.statusCode || "ERR"} · Last checked{" "}
            {new Date(site.lastChecked).toLocaleString()}
          </p>
        </div>
        <button
          onClick={handleInstantCheck}
          disabled={checking}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} />
          {checking ? "Running Live Probe..." : "Run Instant Check"}
        </button>
      </div>

      {banner && (
        <div
          className={`rounded-xl border p-3.5 text-xs flex items-center gap-2 ${
            banner.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
              : "border-red-500/30 bg-red-500/10 text-red-400"
          }`}
        >
          {banner.type === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span>{banner.text}</span>
        </div>
      )}

      {/* Sub-navigation tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        {(
          [
            { id: "overview", label: "Overview" },
            { id: "security", label: "Security & Headers" },
            { id: "ssl", label: "SSL & Live DNS" },
            { id: "verify", label: "Ownership Verification" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
              tab === t.id ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="surface-card p-5">
            <p className="text-xs text-slate-500">Live Availability</p>
            <p className="mt-1 text-2xl font-bold text-emerald-500">HTTP {site.statusCode || "ERR"}</p>
            <p className="mt-1 font-mono text-[11px] text-slate-400">
              Response Time: {site.responseTimeMs} ms
            </p>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs text-slate-500">Passive Security Score</p>
            <p
              className={`mt-1 text-2xl font-bold ${
                site.securityScore >= 85 ? "text-emerald-500" : site.securityScore >= 65 ? "text-amber-500" : "text-red-500"
              }`}
            >
              {site.securityScore} / 100
            </p>
            <p className="mt-1 text-[11px] text-slate-400">{site.openFindings} detected posture issues</p>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs text-slate-500">SSL / TLS Certificate</p>
            <div className="mt-1.5 flex items-center gap-2">
              <StatusBadge status={site.sslStatus} />
              <span className="font-mono text-sm font-bold text-cyan-400">Grade {site.sslGrade}</span>
            </div>
            <p className="mt-2 text-[11px] text-slate-400">
              {site.sslIssuer} · {site.sslExpiryDays > 0 ? `${site.sslExpiryDays}d left` : "Invalid"}
            </p>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs text-slate-500">WAF / Edge Protection</p>
            <p className="mt-1 text-lg font-bold text-blue-400">
              {site.waf?.detected ? site.waf.provider : "Not Detected"}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              SPF: {site.emailSecurity?.hasSpf ? "✓" : "✗"} · DMARC: {site.emailSecurity?.hasDmarc ? "✓" : "✗"}
            </p>
          </div>
        </div>
      )}

      {tab === "security" && (
        <div className="space-y-4">
          <div className="surface-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <Shield className="h-4 w-4 text-blue-500" /> Live HTTP Security Headers
              </h2>
              <Link href="/dashboard/vulnerabilities" className="text-xs text-blue-500 hover:underline">
                Launch Full OWASP Scan →
              </Link>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {headerEntries.map(([name, present]) => (
                <div
                  key={name}
                  className={`rounded-xl border p-3 flex items-center justify-between text-xs ${
                    present
                      ? "border-emerald-500/25 bg-emerald-500/5"
                      : "border-red-500/25 bg-red-500/5"
                  }`}
                >
                  <span className="font-mono font-medium">{name}</span>
                  {present ? (
                    <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Present
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-red-400 font-semibold">
                      <XCircle className="h-3.5 w-3.5" /> Missing
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="surface-card p-4 text-xs space-y-1">
              <p className="text-slate-500">Cookie Security</p>
              <p className="font-semibold">
                {site.cookies?.total ?? 0} cookies · {site.cookies?.missingHttpOnly ?? 0} missing HttpOnly
              </p>
            </div>
            <div className="surface-card p-4 text-xs space-y-1">
              <p className="text-slate-500">CORS Policy</p>
              <p className="font-semibold">
                {site.cors?.wildcardWithCredentials
                  ? "Unsafe Wildcard + Credentials"
                  : site.cors?.allowOrigin || "Restricted (Safe)"}
              </p>
            </div>
            <div className="surface-card p-4 text-xs space-y-1">
              <p className="text-slate-500">Server Header Disclosure</p>
              <p className="font-mono font-semibold">{site.serverHeader || "Hidden / Clean"}</p>
            </div>
          </div>

          {findings.length > 0 && (
            <div className="surface-card p-5 space-y-3">
              <h3 className="text-sm font-bold">Recorded Findings ({findings.length})</h3>
              {findings.map((f) => (
                <div key={f.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={f.severity} />
                      <span className="text-xs font-bold">{f.title}</span>
                    </div>
                    <StatusBadge status={f.status} />
                  </div>
                  <p className="text-xs text-slate-400">{f.description}</p>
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
              <Lock className="h-4 w-4 text-emerald-500" /> Live SSL / TLS Handshake
            </h2>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Issuer</dt>
                <dd className="font-medium">{site.sslIssuer}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Grade</dt>
                <dd className="font-mono font-bold text-cyan-400">{site.sslGrade}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Days Remaining</dt>
                <dd className="font-mono font-bold">{site.sslExpiryDays} days</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">CA Chain Trusted</dt>
                <dd className={site.sslAuthorized ? "text-emerald-500 font-semibold" : "text-red-400 font-semibold"}>
                  {site.sslAuthorized ? "Valid & Trusted" : "Untrusted / Self-Signed"}
                </dd>
              </div>
              {site.sslValidTo && (
                <div className="flex justify-between">
                  <dt className="text-slate-500">Expires At</dt>
                  <dd className="font-mono">{new Date(site.sslValidTo).toLocaleDateString()}</dd>
                </div>
              )}
            </dl>
          </div>
          <div className="surface-card p-5 space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Globe className="h-4 w-4 text-blue-500" /> Live DNS Records (1.1.1.1 / 8.8.8.8)
            </h2>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 shrink-0">A Records</dt>
                <dd className="font-mono text-right break-all">{site.dns?.a?.join(", ") || "None"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 shrink-0">AAAA Records</dt>
                <dd className="font-mono text-right break-all">{site.dns?.aaaa?.join(", ") || "None"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 shrink-0">Nameservers</dt>
                <dd className="font-mono text-right break-all">{site.dns?.ns?.join(", ") || "None"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 shrink-0">MX Records</dt>
                <dd className="font-mono text-right break-all">{site.dns?.mx?.slice(0, 3).join(", ") || "None"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 shrink-0">SPF / DMARC</dt>
                <dd className="font-semibold">
                  SPF: {site.emailSecurity?.hasSpf ? "Configured" : "Missing"} · DMARC:{" "}
                  {site.emailSecurity?.hasDmarc ? "Configured" : "Missing"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {tab === "verify" && (
        <div className="surface-card p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-sm font-bold">Domain Ownership Verification Guide</h2>
              <p className="text-xs text-slate-400">
                Choose either method below and follow the 3 steps to unlock Active OWASP Scanning for{" "}
                <span className="font-mono text-cyan-400">{site.domain}</span>.
              </p>
            </div>
            <button
              onClick={handleVerifyOwnership}
              disabled={verifying}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
            >
              {verifying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              {verifying ? "Checking DNS & HTTPS..." : "Verify Ownership Now"}
            </button>
          </div>

          {/* Method Switcher */}
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setVerifyMethod("dns")}
              className={`rounded-xl border p-4 text-left transition-colors ${
                verifyMethod === "dns"
                  ? "border-blue-500 bg-blue-500/10"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Option 1: DNS TXT Record</span>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                  Recommended
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Best for Cloudflare, Namecheap, GoDaddy, Hostinger & agencies. No code deploy needed.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setVerifyMethod("file")}
              className={`rounded-xl border p-4 text-left transition-colors ${
                verifyMethod === "file"
                  ? "border-blue-500 bg-blue-500/10"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Option 2: Well-Known Verification File</span>
                <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-400">
                  No DNS Access
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Best for Next.js, Vercel, Netlify, WordPress, or cPanel when you only have website/repo access.
              </p>
            </button>
          </div>

          {/* 3-Step Flow */}
          {verifyMethod === "dns" ? (
            <div className="space-y-3">
              {/* Step 1 */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex gap-3.5">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
                  1
                </div>
                <div className="space-y-1 text-xs">
                  <p className="font-semibold">Open your Domain DNS Management Panel</p>
                  <p className="text-slate-400">
                    Log in to your DNS provider (Cloudflare, Namecheap, GoDaddy, Route53, etc.) and navigate to the{" "}
                    <strong className="text-slate-200">DNS Records</strong> section for{" "}
                    <span className="font-mono text-cyan-400">{site.domain}</span>.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex gap-3.5">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
                  2
                </div>
                <div className="flex-1 min-w-0 space-y-3 text-xs">
                  <div>
                    <p className="font-semibold">Add a new TXT Record with these exact values</p>
                    <p className="text-slate-400">
                      Set TTL to <span className="font-mono">Auto</span> or <span className="font-mono">1 min</span>.
                    </p>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    <div className="rounded-lg bg-slate-950 p-2.5">
                      <p className="text-[10px] uppercase text-slate-500">Type</p>
                      <p className="mt-1 font-mono font-bold text-emerald-400">TXT</p>
                    </div>
                    <div className="rounded-lg bg-slate-950 p-2.5">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] uppercase text-slate-500">Host / Name</p>
                        <button
                          type="button"
                          onClick={() => copyText("host", "_securesitepro-verify")}
                          className="text-slate-400 hover:text-white"
                          title="Copy host"
                        >
                          {copiedKey === "host" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                      <p className="mt-1 font-mono text-cyan-400 truncate">_securesitepro-verify</p>
                    </div>
                    <div className="rounded-lg bg-slate-950 p-2.5">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] uppercase text-slate-500">Value / Content</p>
                        <button
                          type="button"
                          onClick={() => copyText("token", site.verifyToken)}
                          className="text-slate-400 hover:text-white"
                          title="Copy token"
                        >
                          {copiedKey === "token" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                      <p className="mt-1 font-mono text-cyan-400 truncate">{site.verifyToken}</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Full DNS lookup checked by SecureSitePro:{" "}
                    <span className="font-mono text-slate-300">_securesitepro-verify.{site.domain}</span>
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex gap-3.5 items-start">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
                  3
                </div>
                <div className="flex-1 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold">Save DNS & Click Verify</p>
                    <p className="text-slate-400">
                      Wait 1–2 minutes for DNS propagation, then click Verify to check live via 1.1.1.1 & 8.8.8.8.
                    </p>
                  </div>
                  <button
                    onClick={handleVerifyOwnership}
                    disabled={verifying}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
                  >
                    {verifying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                    Verify DNS Record
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Step 1 */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex gap-3.5">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-600 text-[11px] font-bold text-white">
                  1
                </div>
                <div className="flex-1 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold">Download your verification file</p>
                    <p className="text-slate-400">
                      This creates <span className="font-mono text-cyan-400">securesitepro-verify.txt</span> containing your exact token.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadVerifyFile(site.verifyToken)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-400 hover:bg-cyan-500/20"
                  >
                    <Download className="h-3.5 w-3.5" /> Download securesitepro-verify.txt
                  </button>
                </div>
              </div>

              {/* Step 2 */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex gap-3.5">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-600 text-[11px] font-bold text-white">
                  2
                </div>
                <div className="flex-1 min-w-0 space-y-2 text-xs">
                  <p className="font-semibold">Upload it to your website&apos;s .well-known folder</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-400">
                    <li>
                      <strong className="text-slate-200">Next.js / Vercel / Netlify:</strong> Place inside{" "}
                      <span className="font-mono text-cyan-400">public/.well-known/securesitepro-verify.txt</span> and deploy.
                    </li>
                    <li>
                      <strong className="text-slate-200">cPanel / WordPress / Apache / Nginx:</strong> Upload inside{" "}
                      <span className="font-mono text-cyan-400">public_html/.well-known/securesitepro-verify.txt</span>.
                    </li>
                  </ul>
                  <div className="rounded-lg bg-slate-950 p-2.5 font-mono text-[11px] text-cyan-400 flex items-center justify-between gap-2">
                    <span className="truncate">https://{site.domain}/.well-known/securesitepro-verify.txt</span>
                    <a
                      href={`https://${site.domain}/.well-known/securesitepro-verify.txt`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-slate-300 hover:text-white shrink-0"
                    >
                      Test URL <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex gap-3.5 items-start">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-600 text-[11px] font-bold text-white">
                  3
                </div>
                <div className="flex-1 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold">Click Verify Ownership</p>
                    <p className="text-slate-400">
                      Once the URL above displays your token in the browser, click Verify to confirm live.
                    </p>
                  </div>
                  <button
                    onClick={handleVerifyOwnership}
                    disabled={verifying}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
                  >
                    {verifying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                    Verify File Live
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
