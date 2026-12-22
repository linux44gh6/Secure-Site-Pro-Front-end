"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Download,
  Gauge,
  Globe,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Shield,
  ShieldAlert,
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
import { StatCard, StatusBadge, SeverityBadge } from "@/components/ui/Badges";
import { GlobalTelemetryMap } from "@/components/ui/GlobalTelemetryMap";
import { AnimatedNumber } from "@/components/ui/MotionWidgets";
import { useApp } from "@/components/providers/AppProvider";
import { backendApi } from "@/lib/api";

interface DashboardSummary {
  source: string;
  organizationId: string;
  totalWebsites: number;
  online: number;
  degraded: number;
  offline: number;
  verifiedCount: number;
  expiringSslCount: number;
  overallUptimePct: number;
  avgResponseTimeMs: number;
  workspaceSecurityScore: number;
  totalChecksExecuted: number;
  criticalFindings: number;
  openFindings: number;
  openIncidents: number;
  chartData: { time: string; responseMs: number; statusCode: number; domain: string }[];
  recentWebsites: {
    id: string;
    name: string;
    domain: string;
    status: string;
    securityScore: number;
    responseTimeMs: number;
    sslStatus: string;
    sslGrade: string;
    verified: boolean;
  }[];
  recentFindings: {
    id: string;
    domain: string;
    severity: string;
    title: string;
    status: string;
    detectedAt: string;
  }[];
  recentIncidents: {
    id: string;
    title: string;
    website: string;
    severity: string;
    stage: string;
    startedAt: string;
  }[];
}

export default function DashboardOverviewPage() {
  const { workspace, user } = useApp();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(true);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getDashboardSummary(workspace.id);
    if (!res.ok) {
      setSummary(null);
      setError(res.error);
    } else {
      setSummary(res.data);
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const handleExport = () => {
    if (!summary) return;
    const blob = new Blob([JSON.stringify({ workspace: workspace.name, exportedAt: new Date().toISOString(), ...summary }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `securesitepro-${workspace.id}-summary.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const total = summary?.totalWebsites ?? 0;
  const online = summary?.online ?? 0;
  const degraded = summary?.degraded ?? 0;
  const offline = summary?.offline ?? 0;
  const onlinePct = total > 0 ? Math.round((online / total) * 100) : 0;
  const degradedPct = total > 0 ? Math.round((degraded / total) * 100) : 0;
  const offlinePct = total > 0 ? Math.round((offline / total) * 100) : 0;

  const onboardingSteps = [
    { label: "Create account & sign in", href: "/login", done: Boolean(user) },
    { label: "Add first live website", href: "/dashboard/websites", done: total > 0 },
    { label: "Verify domain ownership", href: "/dashboard/websites", done: (summary?.verifiedCount ?? 0) > 0 },
    { label: "Enable 2FA Authenticator", href: "/dashboard/settings", done: Boolean(user?.mfaEnabled) },
    { label: "Install Own Threat Sensor", href: "/dashboard/threat-sensor", done: false },
    { label: "Connect Cloudflare / Alerts", href: "/dashboard/integrations", done: false },
  ];
  const completedSteps = onboardingSteps.filter((s) => s.done).length;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {summary?.source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time security, uptime, and telemetry for{" "}
            <span className="font-semibold text-blue-500">{workspace.name}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={loadSummary}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3.5 py-2 text-xs font-semibold hover:border-blue-500/40 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            onClick={handleExport}
            disabled={!summary}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3.5 py-2 text-xs font-semibold hover:border-blue-500/40 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </button>
        </div>
      </div>

      {/* Backend Error Banner */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-red-400">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={loadSummary}
            className="rounded-lg bg-red-500/20 px-3 py-1.5 font-semibold text-red-300 hover:bg-red-500/30"
          >
            Retry
          </button>
        </div>
      )}

      {/* Interactive 6-Step Client Onboarding Guide (Real Progress) */}
      {showOnboarding && (
        <div className="surface-card p-5 space-y-3 border-blue-500/25">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">
                Quick Setup Progress ({completedSteps} of {onboardingSteps.length} Completed)
              </h2>
              <p className="text-xs text-slate-500">
                Complete these steps to unlock full active defense, 2FA & live monitoring.
              </p>
            </div>
            <button onClick={() => setShowOnboarding(false)} className="text-xs text-slate-400 hover:text-white">
              Dismiss
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {onboardingSteps.map((st) => (
              <Link
                key={st.label}
                href={st.href}
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] px-3.5 py-2.5 text-xs hover:border-blue-500/40 transition-colors"
              >
                <span className="flex items-center gap-2 font-medium">
                  {st.done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                  )}
                  <span className={st.done ? "line-through text-slate-400" : ""}>{st.label}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {loading && !summary ? (
        <div className="surface-card py-16 flex flex-col items-center justify-center gap-3 text-xs text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
          <p>Loading live PostgreSQL workspace telemetry...</p>
        </div>
      ) : (
        <>
          {/* Primary KPI Grid (100% Real PostgreSQL Metrics) */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Monitored Websites"
              value={<AnimatedNumber value={total} /> as unknown as string}
              trend={`${online} Online`}
              subtext={`${offline} Offline · ${degraded} Degraded`}
              icon={<Globe className="h-5 w-5" />}
              accent="blue"
            />
            <StatCard
              title="Overall Uptime"
              value={<AnimatedNumber value={summary?.overallUptimePct ?? 0} decimals={2} suffix="%" /> as unknown as string}
              trend={`${summary?.totalChecksExecuted ?? 0} checks`}
              subtext="From live UptimeCheck history"
              icon={<Activity className="h-5 w-5" />}
              accent="green"
            />
            <StatCard
              title="Security Score"
              value={<AnimatedNumber value={summary?.workspaceSecurityScore ?? 0} suffix=" / 100" /> as unknown as string}
              trend={`${summary?.criticalFindings ?? 0} Critical`}
              trendPositive={(summary?.criticalFindings ?? 0) === 0}
              subtext={`${summary?.openFindings ?? 0} posture issues`}
              icon={<Shield className="h-5 w-5" />}
              accent="amber"
            />
            <StatCard
              title="Avg Response Time"
              value={<AnimatedNumber value={summary?.avgResponseTimeMs ?? 0} suffix=" ms" /> as unknown as string}
              trend={`${summary?.verifiedCount ?? 0} Verified`}
              subtext="Live HTTP latency average"
              icon={<Gauge className="h-5 w-5" />}
              accent="cyan"
            />
          </div>

          {/* Live Global Telemetry Map */}
          <GlobalTelemetryMap />

          {/* Secondary Mini Metrics */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="surface-card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-500">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Active Incidents</p>
                  <p className="text-lg font-bold">{summary?.openIncidents ?? 0} Open</p>
                </div>
              </div>
              <Link href="/dashboard/incidents" className="text-xs font-semibold text-blue-500 hover:underline">
                Triage →
              </Link>
            </div>
            <div className="surface-card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500">
                  <Lock className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">SSL Certificates Attention</p>
                  <p className="text-lg font-bold">{summary?.expiringSslCount ?? 0} Sites</p>
                </div>
              </div>
              <Link href="/dashboard/websites" className="text-xs font-semibold text-blue-500 hover:underline">
                Inspect →
              </Link>
            </div>
            <div className="surface-card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-500">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Live Checks Executed</p>
                  <p className="text-lg font-bold">{summary?.totalChecksExecuted ?? 0}</p>
                </div>
              </div>
              <span className="text-xs font-mono text-emerald-500">BullMQ + Live</span>
            </div>
          </div>

          {/* Charts & Health Distribution */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="surface-card p-5 lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-bold">Live Check Response Latency</h2>
                  <p className="text-xs text-slate-500">Real HTTP response time (ms) from PostgreSQL UptimeCheck history</p>
                </div>
                <span className="rounded-lg bg-blue-500/10 px-2.5 py-1 text-xs font-mono text-blue-500">
                  {summary?.chartData?.length ?? 0} samples
                </span>
              </div>
              {summary?.chartData && summary.chartData.length > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={summary.chartData}>
                      <defs>
                        <linearGradient id="respGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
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
                      <Area type="monotone" dataKey="responseMs" stroke="#3b82f6" strokeWidth={2.5} fill="url(#respGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex flex-col items-center justify-center text-center text-xs text-slate-500 gap-3">
                  <Activity className="h-7 w-7 text-slate-600" />
                  <p>No live check history yet. Add a website to start recording real latency telemetry.</p>
                  <Link
                    href="/dashboard/websites"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Website
                  </Link>
                </div>
              )}
            </div>

            <div className="surface-card p-5 flex flex-col justify-between space-y-5">
              <div>
                <h2 className="text-sm font-bold">Website Health Distribution</h2>
                <p className="text-xs text-slate-500">Current operational status across workspace</p>
                <div className="mt-5 space-y-4">
                  {[
                    { label: "Healthy & Online", count: online, pct: onlinePct, color: "bg-emerald-500" },
                    { label: "Degraded Performance", count: degraded, pct: degradedPct, color: "bg-amber-500" },
                    { label: "Offline / Critical", count: offline, pct: offlinePct, color: "bg-red-500" },
                  ].map((item) => (
                    <div key={item.label} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium">{item.label}</span>
                        <span className="font-mono text-slate-400">
                          {item.count} sites ({item.pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4 space-y-2">
                <p className="text-xs font-bold text-cyan-500">Workspace Status</p>
                <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed">
                  {total === 0
                    ? "Your workspace is ready. Add your first website to run live HTTP, TLS & security header checks."
                    : `Monitoring ${total} live website(s) with an average security score of ${summary?.workspaceSecurityScore ?? 0}/100.`}
                </p>
                <Link
                  href="/dashboard/websites"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:underline"
                >
                  Manage Websites <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>

          {/* Monitored Websites & Live Incidents */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="surface-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold">Monitored Websites ({total})</h2>
                <Link href="/dashboard/websites" className="text-xs font-semibold text-blue-500 hover:underline">
                  View All →
                </Link>
              </div>
              {summary?.recentWebsites && summary.recentWebsites.length > 0 ? (
                <div className="space-y-2.5">
                  {summary.recentWebsites.map((site) => (
                    <Link
                      key={site.id}
                      href={`/dashboard/websites/${site.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 hover:border-blue-500/40 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{site.name}</p>
                        <p className="font-mono text-[11px] text-slate-400 truncate">
                          {site.domain} · SSL {site.sslGrade} · {site.responseTimeMs}ms
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-xs font-bold text-emerald-500">{site.securityScore}/100</span>
                        <StatusBadge status={site.status} />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center text-xs text-slate-500">
                  No websites added in this workspace yet.
                </div>
              )}
            </div>

            <div className="surface-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold">Active Incidents & Security Findings</h2>
                <Link href="/dashboard/incidents" className="text-xs font-semibold text-blue-500 hover:underline">
                  Open Incidents →
                </Link>
              </div>
              {summary?.recentIncidents && summary.recentIncidents.length > 0 ? (
                <div className="space-y-2.5">
                  {summary.recentIncidents.map((inc) => (
                    <div
                      key={inc.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <SeverityBadge severity={inc.severity} />
                          <StatusBadge status={inc.stage} />
                        </div>
                        <p className="text-xs font-semibold truncate">{inc.title}</p>
                        <p className="text-[11px] text-slate-500">{inc.website}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-6 text-center text-xs text-emerald-500 space-y-1.5">
                  <CheckCircle2 className="h-6 w-6 mx-auto" />
                  <p className="font-semibold">All clear — 0 active incidents recorded.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
