"use client";

import React, { useState } from "react";
import { CheckCircle2, Lock, Play, Webhook, XCircle } from "lucide-react";
import { API_MONITORS } from "@/lib/mock-data";
import { StatusBadge } from "@/components/ui/Badges";

export default function ApiMonitoringPage() {
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ id: string; code: number; ms: number } | null>(null);

  const runTest = (id: string) => {
    setTestingId(id);
    setTimeout(() => {
      setTestingId(null);
      setTestResult({ id, code: 200, ms: Math.floor(90 + Math.random() * 140) });
    }, 650);
  };

  const methodColor = (m: string) => {
    if (m === "GET") return "bg-emerald-500/15 text-emerald-500";
    if (m === "POST") return "bg-blue-500/15 text-blue-500";
    if (m === "PUT" || m === "PATCH") return "bg-amber-500/15 text-amber-500";
    return "bg-red-500/15 text-red-500";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">API Monitoring & Testing</h1>
          <p className="text-xs text-slate-500">
            Multi-region REST endpoint checks, JSON schema assertions, auth token testing, and latency tracking.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs text-slate-500">
          <Lock className="h-3.5 w-3.5 text-emerald-500" /> API Secrets AES-256 Encrypted
        </span>
      </div>

      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Endpoint</th>
              <th className="px-4 py-3">Env / Collection</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">HTTP</th>
              <th className="px-4 py-3">Latency</th>
              <th className="px-4 py-3">JSON Schema</th>
              <th className="px-4 py-3 text-right">Test Runner</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {API_MONITORS.map((api) => (
              <tr key={api.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${methodColor(api.method)}`}>
                      {api.method}
                    </span>
                    <span className="font-semibold">{api.name}</span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">{api.endpoint}</p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-medium">{api.collection}</p>
                  <p className="text-[11px] text-slate-400">{api.environment}</p>
                </td>
                <td className="px-4 py-3.5"><StatusBadge status={api.status} /></td>
                <td className="px-4 py-3.5 font-mono font-bold">{api.statusCode}</td>
                <td className="px-4 py-3.5 font-mono">{api.latencyMs ? `${api.latencyMs} ms` : "—"}</td>
                <td className="px-4 py-3.5">
                  {api.schemaValid ? (
                    <span className="inline-flex items-center gap-1 text-emerald-500 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Valid
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-red-500 font-medium">
                      <XCircle className="h-3.5 w-3.5" /> Mismatch
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    onClick={() => runTest(api.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600/15 border border-blue-500/30 px-2.5 py-1.5 text-xs font-semibold text-blue-500 hover:bg-blue-600 hover:text-white transition-colors"
                  >
                    <Play className="h-3 w-3" /> {testingId === api.id ? "Running..." : "Run Test"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {testResult && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center justify-between text-xs text-emerald-500">
          <span className="flex items-center gap-2 font-semibold">
            <Webhook className="h-4 w-4" /> Test assertion passed — HTTP {testResult.code} OK · JSON Schema Verified · {testResult.ms}ms
          </span>
          <button onClick={() => setTestResult(null)} className="underline">Dismiss</button>
        </div>
      )}
    </div>
  );
}
