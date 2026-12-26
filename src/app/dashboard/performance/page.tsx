"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Gauge, Info, Loader2, Play, RefreshCw } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";

interface PerfResult {
  domain: string;
  url: string;
  statusCode: number;
  score: number;
  ttfbMs: number;
  totalMs: number;
  htmlSizeKb: number;
  redirects: number;
  contentEncoding: string | null;
  cacheControl: string | null;
  serverHeader: string | null;
  resources: { scripts: number; stylesheets: number; images: number };
  coreWebVitalsNote: string;
  recommendations: string[];
  measuredAt: string;
}

export default function PerformancePage() {
  const { workspace } = useApp();
  const [sites, setSites] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [customUrl, setCustomUrl] = useState("");
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PerfResult | null>(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getPerformanceHistory(workspace.id);
    if (!res.ok) {
      setError(res.error);
      setSites([]);
    } else {
      const list = res.data.websites || [];
      setSites(list);
      setSelectedId((prev) => (prev && list.some((s: any) => s.id === prev) ? prev : list[0]?.id || ""));
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const runCheck = async () => {
    setError(null);
    setRunning(true);
    const payload = customUrl.trim()
      ? { url: `https://${customUrl.trim().replace(/^(https?:\/\/)+/i, "")}` }
      : { websiteId: selectedId };
    const res = await backendApi.runPerformanceCheck(payload, workspace.id);
    setRunning(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setResult(res.data);
    loadHistory();
  };

  const chartData = sites.map((w) => ({
    name: w.domain.replace(/^www\./, "").split(".")[0],
    score: w.performanceScore,
    ttfb: w.lastTtfbMs,
  }));

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Performance Monitoring</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              Live HTTP Probe
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real measured TTFB, total response time, HTML payload size, caching headers & resource counts.
          </p>
        </div>
        <button
          onClick={loadHistory}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-blue-500/50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Live Check Runner */}
      <div className="surface-card p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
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
            onClick={runCheck}
            disabled={running || (!selectedId && !customUrl.trim())}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            {running ? "Measuring..." : "Run Live Speed Check"}
          </button>
        </div>

        <div className="flex items-start gap-2 rounded-lg bg-slate-100 dark:bg-slate-900/70 p-2.5 text-[11px] text-slate-500 dark:text-slate-400">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-cyan-500" />
          <span>
            Honest telemetry: TTFB, total latency, HTML size, redirects & caching headers are measured live. Browser-rendered Core Web Vitals (LCP/INP/CLS) require Lighthouse or Google PageSpeed Insights API and are not fabricated.
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Live Result Cards */}
      {result && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="surface-card p-5">
              <p className="text-xs text-slate-500">HTTP Performance Score</p>
              <p
                className={`mt-1 text-3xl font-extrabold ${
                  result.score >= 85 ? "text-emerald-500" : result.score >= 65 ? "text-amber-500" : "text-red-500"
                }`}
              >
                {result.score} / 100
              </p>
              <p className="mt-1 font-mono text-[11px] text-slate-400">
                {result.domain} · HTTP {result.statusCode}
              </p>
            </div>
            <div className="surface-card p-5">
              <p className="text-xs text-slate-500">Time to First Byte (TTFB)</p>
              <p className="mt-1 text-3xl font-extrabold text-cyan-400">{result.ttfbMs} ms</p>
              <p className="mt-1 text-[11px] text-slate-400">Total download: {result.totalMs} ms</p>
            </div>
            <div className="surface-card p-5">
              <p className="text-xs text-slate-500">HTML Payload Size</p>
              <p className="mt-1 text-3xl font-extrabold text-blue-500">{result.htmlSizeKb} KB</p>
              <p className="mt-1 font-mono text-[11px] text-slate-400">
                Encoding: {result.contentEncoding || "none"} · {result.redirects} redirect(s)
              </p>
            </div>
            <div className="surface-card p-5">
              <p className="text-xs text-slate-500">Detected HTML Resources</p>
              <p className="mt-1 text-lg font-bold">
                {result.resources.scripts} JS · {result.resources.stylesheets} CSS · {result.resources.images} IMG
              </p>
              <p className="mt-1 font-mono text-[11px] text-slate-400 truncate">
                Cache: {result.cacheControl || "Not set"}
              </p>
            </div>
          </div>

          <div className="surface-card p-5 space-y-2.5">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Optimization Recommendations
            </h2>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {result.recommendations.map((rec, i) => (
                <li key={i} className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2">
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Workspace Comparison Chart */}
      <div className="surface-card p-5">
        <h2 className="text-sm font-bold flex items-center gap-2 mb-4">
          <Gauge className="h-4 w-4 text-blue-500" /> Workspace Website Performance Scores
        </h2>
        {loading ? (
          <div className="h-56 flex items-center justify-center text-xs text-slate-400 gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-blue-500" /> Loading PostgreSQL metrics...
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-xs text-slate-500">
            No workspace websites yet. Run a live speed check on any URL above or add a website first.
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0c1427",
                    borderColor: "#1e293b",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="score" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
