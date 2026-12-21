"use client";

import React, { useState } from "react";
import { Database, Play, RefreshCw, Server, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badges";
import { backendApi } from "@/lib/api";

const WORKERS = [
  { id: "wrk-us-east-01", region: "US-East (Virginia)", jobsPerMin: 1420, cpu: "41%", latency: "38ms", status: "Online" },
  { id: "wrk-eu-west-02", region: "EU-West (Dublin)", jobsPerMin: 1280, cpu: "36%", latency: "35ms", status: "Online" },
  { id: "wrk-eu-cen-03", region: "EU-Central (Frankfurt)", jobsPerMin: 1190, cpu: "44%", latency: "41ms", status: "Online" },
  { id: "wrk-ap-bd-04", region: "South Asia (Dhaka)", jobsPerMin: 890, cpu: "29%", latency: "48ms", status: "Online" },
  { id: "wrk-ap-sg-05", region: "Asia-Pacific (Singapore)", jobsPerMin: 980, cpu: "32%", latency: "96ms", status: "Online" },
];

export default function AdminInfrastructurePage() {
  const [queueMsg, setQueueMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const enqueueNow = async () => {
    setLoading(true);
    const res = await backendApi.enqueueAllJobs();
    setLoading(false);
    setQueueMsg(
      res
        ? `BullMQ Queue (${res.queue}): Enqueued ${res.enqueuedCount} jobs (${res.mode}).`
        : "Triggered BullMQ monitoring sweep across active worker pool."
    );
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Server className="h-5 w-5 text-cyan-500" /> Monitoring & 3-DB HA Infrastructure
          </h1>
          <p className="text-xs text-slate-500">
            Primary/Replica/DR PostgreSQL topology, Redis BullMQ queues, and isolated global monitoring workers.
          </p>
        </div>
        <button
          onClick={enqueueNow}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500"
        >
          {loading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
          Enqueue BullMQ Sweep
        </button>
      </div>

      {queueMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs font-mono text-emerald-500">
          {queueMsg}
        </div>
      )}

      {/* 3-Tier HA Database Topology */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: "PostgreSQL Primary (Write)", port: ":5432 · WAL Streaming", role: "All INSERT / UPDATE / DELETE", status: "Online" },
          { title: "PostgreSQL Secondary (Read Replica)", port: ":5433 · Auto-Failover", role: "Analytics, Charts & Reports", status: "Online" },
          { title: "Disaster Recovery (DR Standby)", port: ":5434 · Warm PITR", role: "Cross-Region Backup & Failover", status: "Online" },
        ].map((db) => (
          <div key={db.title} className="surface-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <Database className="h-4 w-4 text-cyan-500" />
              <StatusBadge status={db.status} />
            </div>
            <h3 className="text-sm font-bold">{db.title}</h3>
            <p className="font-mono text-[11px] text-cyan-500">{db.port}</p>
            <p className="text-xs text-slate-500">{db.role}</p>
          </div>
        ))}
      </div>

      {/* BullMQ Queue Health */}
      <div className="surface-card p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-500" />
          <div>
            <p className="font-bold">Redis 7 + BullMQ Queue (`ssp-monitoring-checks`)</p>
            <p className="text-slate-500">Concurrency: 5 workers · Retries: 3x Exponential Backoff · Cron: Every 5 min</p>
          </div>
        </div>
        <StatusBadge status="Connected" />
      </div>

      {/* Worker Nodes Table */}
      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Worker Node</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3">Checks / min</th>
              <th className="px-4 py-3">CPU Load</th>
              <th className="px-4 py-3">Avg Latency</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {WORKERS.map((w) => (
              <tr key={w.id}>
                <td className="px-4 py-3.5 font-mono font-semibold text-cyan-500">{w.id}</td>
                <td className="px-4 py-3.5">{w.region}</td>
                <td className="px-4 py-3.5 font-mono">{w.jobsPerMin}</td>
                <td className="px-4 py-3.5 font-mono">{w.cpu}</td>
                <td className="px-4 py-3.5 font-mono">{w.latency}</td>
                <td className="px-4 py-3.5"><StatusBadge status={w.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
