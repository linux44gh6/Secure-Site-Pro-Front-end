"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, Download, FileSearch, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";

interface LiveAuditLog {
  id: string;
  time: string;
  actor: string;
  category: string;
  action: string;
  ip: string;
}

export default function AuditLogsPage() {
  const { workspace } = useApp();
  const [logs, setLogs] = useState<LiveAuditLog[]>([]);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cat, setCat] = useState("All");

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getAuditLogs(workspace.id);
    if (!res.ok) {
      setError(res.error);
      setLogs([]);
    } else {
      setLogs(res.data.logs || []);
      setSource(res.data.source || "");
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const categories = ["All", ...Array.from(new Set(logs.map((l) => l.category)))];
  const filtered = logs.filter((e) => cat === "All" || e.category === cat);

  const exportCsv = () => {
    const header = "Timestamp,Actor,Category,Action,IP\n";
    const rows = filtered
      .map((l) =>
        [l.time, l.actor, l.category, l.action, l.ip]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `securesitepro-audit-logs-${workspace.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <FileSearch className="h-5 w-5 text-blue-500" /> Compliance & Audit Logs
            </h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Immutable PostgreSQL audit trail of actions across {workspace.name}.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadLogs}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-blue-500/50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                cat === c ? "bg-blue-600 text-white border-blue-600" : "border-slate-200 dark:border-slate-800 text-slate-500"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-500 font-semibold">
          <ShieldCheck className="h-4 w-4" /> Retention Policy: 365 Days
        </span>
      </div>

      <div className="surface-card overflow-x-auto">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            <p>Loading audit logs from PostgreSQL...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400">
            No audit events recorded in this workspace yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Event Action</th>
                <th className="px-4 py-3">Source IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((ev) => (
                <tr key={ev.id}>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400">{new Date(ev.time).toLocaleString()}</td>
                  <td className="px-4 py-3.5 font-semibold">{ev.actor}</td>
                  <td className="px-4 py-3.5">
                    <span className="rounded bg-blue-500/15 px-2 py-0.5 text-[11px] font-semibold text-blue-500">
                      {ev.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">{ev.action}</td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400">{ev.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
