"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, Shield, X } from "lucide-react";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badges";

interface LiveFinding {
  id: string;
  websiteId: string;
  websiteName: string;
  domain: string;
  category: string;
  severity: string;
  status: string;
  title: string;
  description: string;
  evidence: string;
  recommendation: string;
  confidence: number;
  detectedAt: string;
}

export default function SecurityCenterPage() {
  const { workspace } = useApp();
  const [findings, setFindings] = useState<LiveFinding[]>([]);
  const [score, setScore] = useState(0);
  const [websiteCount, setWebsiteCount] = useState(0);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<LiveFinding | null>(null);
  const [category, setCategory] = useState("All");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadFindings = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getFindings(workspace.id);
    if (!res.ok) {
      setError(res.error);
      setFindings([]);
    } else {
      setFindings(res.data.findings || []);
      setScore(res.data.workspaceSecurityScore || 0);
      setWebsiteCount(res.data.websiteCount || 0);
      setSource(res.data.source || "");
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadFindings();
  }, [loadFindings]);

  const categories = ["All", "OWASP", "Exposed Files", "SSL/TLS", "Headers", "File Integrity", "DNS"];
  const filtered = findings.filter((f) => category === "All" || f.category === category);

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    const res = await backendApi.updateFindingStatus(id, status, workspace.id);
    setUpdatingId(null);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setFindings((prev) => prev.map((f) => (f.id === id ? res.data.finding : f)));
    if (selected?.id === id) setSelected(res.data.finding);
  };

  const openCount = findings.filter((f) => f.status === "Open").length;
  const criticalCount = findings.filter((f) => f.severity === "Critical" && f.status !== "Resolved").length;
  const resolvedCount = findings.filter((f) => f.status === "Resolved").length;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Security Center</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Evidence-backed security findings stored in PostgreSQL for {workspace.name}.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadFindings}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-blue-500/50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <div className="flex items-center gap-3 rounded-2xl border border-blue-500/30 bg-blue-500/10 px-4 py-2">
            <Shield className="h-5 w-5 text-blue-500" />
            <div>
              <p className="text-[10px] uppercase font-semibold text-blue-400">Workspace Score</p>
              <p className="text-lg font-extrabold text-blue-500">{score} / 100</p>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card p-4">
          <p className="text-xs text-slate-500">Monitored Websites</p>
          <p className="mt-1 text-2xl font-bold">{websiteCount}</p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs text-slate-500">Open Findings</p>
          <p className="mt-1 text-2xl font-bold text-amber-500">{openCount}</p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs text-slate-500">Critical Active</p>
          <p className="mt-1 text-2xl font-bold text-red-500">{criticalCount}</p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs text-slate-500">Resolved Findings</p>
          <p className="mt-1 text-2xl font-bold text-emerald-500">{resolvedCount}</p>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${
              category === cat
                ? "bg-blue-600 text-white border-blue-600"
                : "border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Findings Table */}
      <div className="surface-card overflow-x-auto">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            <p>Loading live security findings from PostgreSQL...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <CheckCircle2 className="h-7 w-7 text-emerald-500 mx-auto" />
            <p className="text-xs text-slate-400">
              No security findings recorded yet. Run an authorized scan in the Vulnerability Scanner to save live findings.
            </p>
            <Link
              href="/dashboard/vulnerabilities"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Open Vulnerability Scanner
            </Link>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Finding</th>
                <th className="px-4 py-3">Website</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3.5"><SeverityBadge severity={f.severity} /></td>
                  <td className="px-4 py-3.5 max-w-sm">
                    <p className="font-semibold text-slate-900 dark:text-white">{f.title}</p>
                    <p className="text-[11px] text-slate-400">{new Date(f.detectedAt).toLocaleString()}</p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[11px]">{f.domain}</td>
                  <td className="px-4 py-3.5">{f.category}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={f.status} /></td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => setSelected(f)}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 font-medium hover:border-blue-500/50 hover:text-blue-500"
                    >
                      Inspect Evidence
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Finding Evidence Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-[#0c1427] border-l border-slate-200 dark:border-slate-800 p-6 overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={selected.severity} />
                  <span className="font-mono text-xs text-slate-400">{selected.domain}</span>
                </div>
                <h2 className="text-base font-bold">{selected.title}</h2>
              </div>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-400 uppercase text-[10px]">Description</p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-300">{selected.description}</p>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-400 uppercase text-[10px]">
                Verified Evidence (Confidence: {selected.confidence}%)
              </p>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 font-mono text-[11px] text-cyan-400 break-all">
                {selected.evidence}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-400 uppercase text-[10px]">Recommended Solution</p>
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-emerald-600 dark:text-emerald-300 leading-relaxed">
                {selected.recommendation}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-400 uppercase text-[10px]">Update Finding Workflow Status</p>
              <div className="grid grid-cols-2 gap-2">
                {["Open", "Investigating", "Resolved", "Accepted Risk"].map((st) => (
                  <button
                    key={st}
                    disabled={updatingId === selected.id}
                    onClick={() => updateStatus(selected.id, st)}
                    className={`rounded-xl border py-2 text-xs font-semibold ${
                      selected.status === st
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-slate-200 dark:border-slate-800 hover:border-blue-500/40"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
