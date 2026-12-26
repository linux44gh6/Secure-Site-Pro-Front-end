"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Loader2, Play, SearchCheck } from "lucide-react";
import { backendApi, type LiveWebsite } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";

interface SeoCheck {
  name: string;
  passed: boolean;
  value: string;
  detail: string;
}

interface SeoAuditResult {
  domain: string;
  url: string;
  statusCode: number;
  score: number;
  passedCount: number;
  totalChecks: number;
  checks: SeoCheck[];
  auditedAt: string;
}

export default function SeoMonitoringPage() {
  const { workspace } = useApp();
  const [sites, setSites] = useState<LiveWebsite[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [customUrl, setCustomUrl] = useState("");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audit, setAudit] = useState<SeoAuditResult | null>(null);

  const loadSites = useCallback(async () => {
    const res = await backendApi.getWebsites(workspace.id);
    if (res.ok) {
      const list = res.data.websites || [];
      setSites(list);
      setSelectedId((prev) => (prev && list.some((s) => s.id === prev) ? prev : list[0]?.id || ""));
    }
  }, [workspace.id]);

  useEffect(() => {
    loadSites();
  }, [loadSites]);

  const runAudit = async () => {
    setError(null);
    setRunning(true);
    const payload = customUrl.trim()
      ? { url: `https://${customUrl.trim().replace(/^(https?:\/\/)+/i, "")}` }
      : { websiteId: selectedId };
    const res = await backendApi.runSeoAudit(payload, workspace.id);
    setRunning(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setAudit(res.data);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <SearchCheck className="h-5 w-5 text-emerald-500" /> Technical SEO Monitoring & Audit
            </h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              Live HTML Audit
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real live checks for title, meta description, H1/H2, canonical, robots.txt, sitemap.xml, JSON-LD, Open Graph & image alt tags.
          </p>
        </div>
      </div>

      {/* Live SEO Audit Controls */}
      <div className="surface-card p-5 flex flex-wrap items-center gap-3">
        {sites.length > 0 && (
          <select
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setCustomUrl("");
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3 py-2 text-xs font-mono outline-none"
          >
            {sites.map((w) => (
              <option key={w.id} value={w.id}>
                {w.domain}
              </option>
            ))}
          </select>
        )}
        <input
          value={customUrl}
          onChange={(e) => setCustomUrl(e.target.value)}
          placeholder="Or enter any live URL (e.g. cloudflare.com)..."
          className="flex-1 min-w-[220px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs font-mono outline-none focus:border-blue-500"
        />
        <button
          onClick={runAudit}
          disabled={running || (!selectedId && !customUrl.trim())}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
        >
          {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
          {running ? "Crawling Live HTML..." : "Run Live SEO Audit"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!audit ? (
        <div className="surface-card py-16 text-center space-y-2 text-xs text-slate-400">
          <SearchCheck className="h-7 w-7 text-slate-500 mx-auto" />
          <p className="font-semibold text-slate-300">No SEO audit run yet</p>
          <p>Select a workspace website or enter any URL above and click Run Live SEO Audit.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="surface-card p-5">
              <p className="text-xs text-slate-500">Live SEO Score ({audit.domain})</p>
              <p
                className={`mt-1 text-3xl font-extrabold ${
                  audit.score >= 80 ? "text-emerald-500" : audit.score >= 55 ? "text-amber-500" : "text-red-500"
                }`}
              >
                {audit.score} / 100
              </p>
              <p className="text-[11px] text-slate-400 mt-1">HTTP {audit.statusCode}</p>
            </div>
            <div className="surface-card p-5">
              <p className="text-xs text-slate-500">Passed Checks</p>
              <p className="mt-1 text-3xl font-extrabold text-blue-500">
                {audit.passedCount} / {audit.totalChecks}
              </p>
              <p className="text-[11px] text-emerald-500 mt-1">Verified directly from live HTML</p>
            </div>
            <div className="surface-card p-5">
              <p className="text-xs text-slate-500">Warnings / Missing</p>
              <p className="mt-1 text-3xl font-extrabold text-amber-500">
                {audit.totalChecks - audit.passedCount}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Audited {new Date(audit.auditedAt).toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="surface-card p-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {audit.checks.map((chk) => (
              <div
                key={chk.name}
                className={`rounded-xl border p-4 space-y-2 text-xs ${
                  chk.passed
                    ? "border-emerald-500/25 bg-emerald-500/5"
                    : "border-amber-500/25 bg-amber-500/5"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold">{chk.name}</p>
                  {chk.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                  )}
                </div>
                <p className="font-mono text-[11px] text-cyan-400 break-all">{chk.value}</p>
                <p className="text-[11px] text-slate-400">{chk.detail}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
