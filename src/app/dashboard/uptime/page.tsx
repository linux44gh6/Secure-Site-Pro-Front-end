"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ExternalLink,
  Globe,
  Loader2,
  Lock,
  Play,
  Plus,
  RefreshCw,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatusBadge } from "@/components/ui/Badges";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";

interface UptimeMonitor {
  id: string;
  name: string;
  domain: string;
  url: string;
  status: string;
  statusCode: number;
  avgLatencyMs: number;
  latestLatencyMs: number;
  checksCount: number;
  uptime24h: number;
  uptime7d: number;
  uptime30d: number;
  uptime90d: number;
  sslStatus: string;
  sslExpiryDays: number;
  sslGrade: string;
  lastChecked: string;
}

export default function UptimeMonitoringPage() {
  const { workspace } = useApp();
  const [monitors, setMonitors] = useState<UptimeMonitor[]>([]);
  const [chartData, setChartData] = useState<{ time: string; responseMs: number; domain: string }[]>([]);
  const [totalChecks, setTotalChecks] = useState(0);
  const [source, setSource] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [sweeping, setSweeping] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadUptime = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getUptimeOverview(workspace.id);
    if (!res.ok) {
      setError(res.error);
      setMonitors([]);
      setChartData([]);
    } else {
      setMonitors(res.data.monitors || []);
      setChartData(res.data.chartData || []);
      setTotalChecks(res.data.totalChecks || 0);
      setSource(res.data.source || "");
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadUptime();
  }, [loadUptime]);

  const handleRecheck = async (id: string, domain: string) => {
    setCheckingId(id);
    setNotice(null);
    const res = await backendApi.checkWebsite(id, workspace.id);
    setCheckingId(null);
    if (!res.ok) {
      setNotice(`Check failed for ${domain}: ${res.error}`);
      return;
    }
    setNotice(`Live check saved for ${domain}: HTTP ${res.data.website.statusCode} · ${res.data.website.responseTimeMs}ms`);
    loadUptime();
  };

  const handleSweepAll = async () => {
    setSweeping(true);
    setNotice(null);
    const res = await backendApi.enqueueAllJobs();
    setSweeping(false);
    if (!res.ok) {
      setNotice(res.error);
      return;
    }
    setNotice(`Enqueued ${res.data.enqueuedCount} monitoring job(s) in BullMQ (${res.data.queue}).`);
  };

  const onlineCount = monitors.filter((m) => m.status === "Online").length;
  const offlineCount = monitors.filter((m) => m.status === "Offline").length;
  const avgLatency =
    monitors.length > 0
      ? Math.round(monitors.reduce((acc, m) => acc + (m.latestLatencyMs || 0), 0) / monitors.length)
      : 0;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Uptime Monitoring</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real HTTP/HTTPS availability history from PostgreSQL UptimeCheck records & BullMQ cron worker (every 5 min).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleSweepAll}
            disabled={sweeping}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-400 hover:bg-cyan-500/20 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" /> {sweeping ? "Queueing..." : "Run BullMQ Sweep"}
          </button>
          <button
            onClick={loadUptime}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-blue-500/50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <Link
            href="/status"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/15"
          >
            Status Page <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 text-xs font-mono text-blue-400">
          {notice}
        </div>
      )}

      {/* Live Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card p-4">
          <p className="text-xs text-slate-500">Active Monitors</p>
          <p className="mt-1 text-2xl font-bold">{monitors.length}</p>
          <p className="text-[11px] text-emerald-500">{onlineCount} online · {offlineCount} offline</p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs text-slate-500">Recorded Checks (90d)</p>
          <p className="mt-1 text-2xl font-bold text-blue-500">{totalChecks}</p>
          <p className="text-[11px] text-slate-400">Stored in PostgreSQL</p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs text-slate-500">Avg Latest Latency</p>
          <p className="mt-1 text-2xl font-bold text-cyan-400">{avgLatency} ms</p>
          <p className="text-[11px] text-slate-400">Live HTTP round-trip</p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs text-slate-500">Monitoring Engine</p>
          <p className="mt-1 text-lg font-bold text-emerald-500">Local BullMQ Worker</p>
          <p className="text-[11px] text-slate-400">Auto-sweep every 5 minutes</p>
        </div>
      </div>

      {/* Live Latency Chart */}
      {chartData.length > 0 && (
        <div className="surface-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-500" /> Recent Check Latency (ms)
            </h2>
            <span className="text-[11px] font-mono text-slate-400">Last {chartData.length} checks</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="uptimeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} unit="ms" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0c1427",
                    borderColor: "#1e293b",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />
                <Area type="monotone" dataKey="responseMs" stroke="#10b981" strokeWidth={2} fill="url(#uptimeGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Uptime Monitors Table */}
      <div className="surface-card overflow-x-auto">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Globe className="h-4 w-4 text-cyan-500" /> Active HTTP/HTTPS Monitors
          </h2>
          <span className="text-xs text-slate-400">{monitors.length} total</span>
        </div>
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            <p>Loading live uptime records from PostgreSQL...</p>
          </div>
        ) : monitors.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <Activity className="h-7 w-7 text-slate-500 mx-auto" />
            <p className="text-xs text-slate-400">No uptime monitors yet. Add a website to start tracking live availability.</p>
            <Link
              href="/dashboard/websites"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" /> Add Website
            </Link>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Monitor</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">24h</th>
                <th className="px-4 py-3">7d</th>
                <th className="px-4 py-3">30d</th>
                <th className="px-4 py-3">90d</th>
                <th className="px-4 py-3">Avg Latency</th>
                <th className="px-4 py-3">Checks</th>
                <th className="px-4 py-3">SSL</th>
                <th className="px-4 py-3 text-right">Check</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {monitors.map((w) => (
                <tr key={w.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3.5">
                    <Link href={`/dashboard/websites/${w.id}`} className="font-semibold hover:text-blue-500">
                      {w.name}
                    </Link>
                    <p className="font-mono text-[11px] text-slate-400">{w.domain}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={w.status} />
                    <p className="mt-0.5 font-mono text-[10px] text-slate-400">HTTP {w.statusCode || "ERR"}</p>
                  </td>
                  <td className="px-4 py-3.5 font-mono">{w.uptime24h}%</td>
                  <td className="px-4 py-3.5 font-mono">{w.uptime7d}%</td>
                  <td className="px-4 py-3.5 font-mono font-bold">{w.uptime30d}%</td>
                  <td className="px-4 py-3.5 font-mono">{w.uptime90d}%</td>
                  <td className="px-4 py-3.5 font-mono">{w.avgLatencyMs ? `${w.avgLatencyMs} ms` : "—"}</td>
                  <td className="px-4 py-3.5 font-mono text-slate-400">{w.checksCount}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1">
                      <Lock className={`h-3.5 w-3.5 ${w.sslExpiryDays < 14 ? "text-red-500" : "text-emerald-500"}`} />
                      <span className="font-mono">{w.sslExpiryDays > 0 ? `${w.sslExpiryDays}d` : "Expired"}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => handleRecheck(w.id, w.domain)}
                      disabled={checkingId === w.id}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 hover:border-blue-500/50 hover:text-blue-500 disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3 w-3 ${checkingId === w.id ? "animate-spin" : ""}`} /> Now
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
