"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, Database, Loader2, Play, RefreshCw, Server, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badges";
import { backendApi } from "@/lib/api";

interface LiveHealthResponse {
  status?: string;
  service?: string;
  uptimeSeconds?: number;
  timestamp?: string;
  databaseTopology?: {
    primaryWrite: string;
    secondaryReadReplica: string;
    disasterRecoveryStandby: string;
  };
  workerEngine?: {
    redis: string;
    queue: string;
    concurrency: number;
    retries: string;
    jobs: {
      waiting: number;
      active: number;
      completed: number;
      failed: number;
    };
  };
}

export default function AdminInfrastructurePage() {
  const [health, setHealth] = useState<LiveHealthResponse | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(true);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [queueMsg, setQueueMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [sweeping, setSweeping] = useState(false);

  const loadHealth = useCallback(async () => {
    setLoadingHealth(true);
    setHealthError(null);
    const res = await backendApi.getHealth();
    if (!res.ok) {
      setHealth(null);
      setHealthError(res.error);
    } else {
      setHealth(res.data);
    }
    setLoadingHealth(false);
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  const enqueueNow = async () => {
    setSweeping(true);
    setQueueMsg(null);
    const res = await backendApi.enqueueAllJobs();
    setSweeping(false);
    if (!res.ok) {
      setQueueMsg({ type: "error", text: res.error });
      return;
    }
    setQueueMsg({
      type: "success",
      text: `BullMQ Queue (${res.data.queue}): Enqueued ${res.data.enqueuedCount} jobs (${res.data.mode}).`,
    });
    loadHealth();
  };

  const db = health?.databaseTopology;
  const primaryConnected = db?.primaryWrite === "CONNECTED";
  const replicaConnected = db?.secondaryReadReplica === "CONNECTED";
  const drConnected = db?.disasterRecoveryStandby === "STANDBY_READY" || db?.disasterRecoveryStandby === "CONNECTED";

  const worker = health?.workerEngine;
  const redisConnected = worker?.redis === "CONNECTED";

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Server className="h-5 w-5 text-cyan-500" /> Monitoring & 3-DB HA Infrastructure
            </h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              Live Telemetry
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real-time health from NestJS Backend (:4000), PostgreSQL HA topology, and Redis BullMQ queue.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadHealth}
            disabled={loadingHealth}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-cyan-500/50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingHealth ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            onClick={enqueueNow}
            disabled={sweeping || Boolean(healthError)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
          >
            {sweeping ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            Enqueue BullMQ Sweep
          </button>
        </div>
      </div>

      {healthError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-red-400">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{healthError}</span>
          </div>
          <button
            onClick={loadHealth}
            className="rounded-lg bg-red-500/20 px-3 py-1.5 font-semibold text-red-300 hover:bg-red-500/30"
          >
            Retry
          </button>
        </div>
      )}

      {queueMsg && (
        <div
          className={`rounded-xl border p-3.5 text-xs font-mono ${
            queueMsg.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
              : "border-red-500/30 bg-red-500/10 text-red-400"
          }`}
        >
          {queueMsg.text}
        </div>
      )}

      {loadingHealth && !health ? (
        <div className="surface-card py-16 flex flex-col items-center justify-center gap-3 text-xs text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin text-cyan-500" />
          <p>Fetching live infrastructure health from /api/v1/health...</p>
        </div>
      ) : (
        <>
          {/* 3-Tier HA Database Topology (Live Status) */}
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "PostgreSQL Primary (Write)",
                port: ":5532 · WAL Streaming",
                rawState: db?.primaryWrite || "DISCONNECTED",
                role: "All INSERT / UPDATE / DELETE",
                connected: primaryConnected,
              },
              {
                title: "PostgreSQL Secondary (Read Replica)",
                port: ":5533 · Auto-Failover",
                rawState: db?.secondaryReadReplica || "DISCONNECTED",
                role: "Analytics, Charts & Reports",
                connected: replicaConnected,
              },
              {
                title: "Disaster Recovery (DR Standby)",
                port: ":5534 · Warm PITR",
                rawState: db?.disasterRecoveryStandby || "NOT_CONFIGURED",
                role: "Cross-Region Backup & Failover",
                connected: drConnected,
              },
            ].map((node) => (
              <div key={node.title} className="surface-card p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <Database className={`h-4 w-4 ${node.connected ? "text-emerald-500" : "text-slate-500"}`} />
                  <StatusBadge status={node.connected ? "Online" : "Offline"} />
                </div>
                <h3 className="text-sm font-bold">{node.title}</h3>
                <p className="font-mono text-[11px] text-cyan-500">{node.port}</p>
                <p className="font-mono text-[11px] text-amber-400">State: {node.rawState}</p>
                <p className="text-xs text-slate-500">
                  {node.connected ? node.role : "Configure DATABASE_URL in backend .env & restart server."}
                </p>
              </div>
            ))}
          </div>

          {/* Live Redis + BullMQ Queue Health */}
          <div className="surface-card p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <ShieldCheck className={`h-5 w-5 ${redisConnected ? "text-emerald-500" : "text-amber-500"}`} />
              <div>
                <p className="font-bold">
                  Redis 7 + BullMQ Queue (<span className="font-mono">{worker?.queue || "ssp-monitoring-checks"}</span>)
                </p>
                <p className="text-slate-500">
                  Redis: <span className="font-mono text-cyan-400">{worker?.redis || "DISCONNECTED"}</span>
                  {worker && ` · Concurrency: ${worker.concurrency} · Retries: ${worker.retries}`}
                  {worker?.jobs &&
                    ` · Waiting: ${worker.jobs.waiting} · Active: ${worker.jobs.active} · Completed: ${worker.jobs.completed} · Failed: ${worker.jobs.failed}`}
                </p>
              </div>
            </div>
            <StatusBadge status={redisConnected ? "Connected" : "Offline"} />
          </div>

          {/* Real Active Worker Node Table */}
          <div className="surface-card overflow-x-auto">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Active Monitoring Workers
              </h2>
              <span className="text-[11px] text-slate-500">
                {health ? "1 Local Worker Online" : "0 Workers"}
              </span>
            </div>
            {health ? (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Worker Process</th>
                    <th className="px-4 py-3">Redis Queue</th>
                    <th className="px-4 py-3">Jobs Completed</th>
                    <th className="px-4 py-3">Process Uptime</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-3.5 font-mono font-semibold text-cyan-500">local-nestjs-worker-01</td>
                    <td className="px-4 py-3.5 font-mono">{worker?.queue || "ssp-monitoring-checks"}</td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-emerald-500">
                      {worker?.jobs?.completed ?? 0} completed ({worker?.jobs?.failed ?? 0} failed)
                    </td>
                    <td className="px-4 py-3.5 font-mono">
                      {typeof health.uptimeSeconds === "number" ? `${Math.round(health.uptimeSeconds)}s` : "Live"}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={redisConnected ? "Online" : "Degraded"} />
                    </td>
                  </tr>
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center text-xs text-slate-500">
                No active monitoring workers connected.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
