"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Download,
  Gauge,
  Globe,
  Lock,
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
import { INCIDENTS, MONITORING_CHART_DATA, SECURITY_FINDINGS, WEBSITES } from "@/lib/mock-data";

export default function DashboardOverviewPage() {
  const { workspace } = useApp();
  const [dateRange, setDateRange] = useState("7d");
  const [exported, setExported] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true);

  const onboardingSteps = [
    { label: "Add first website URL", href: "/dashboard/websites", done: true },
    { label: "Verify domain ownership", href: "/dashboard/websites", done: true },
    { label: "Enable 2FA Authenticator", href: "/dashboard/settings", done: false },
    { label: "Install Own Threat Sensor", href: "/dashboard/threat-sensor", done: false },
    { label: "Connect Alert Channels", href: "/dashboard/integrations", done: true },
    { label: "Configure White-Label", href: "/dashboard/white-label", done: false },
  ];

  const onlineCount = WEBSITES.filter((w) => w.status === "Online").length;
  const offlineCount = WEBSITES.filter((w) => w.status === "Offline").length;
  const expiringSsl = WEBSITES.filter((w) => w.sslStatus !== "Valid").length;
  const criticalVulns = SECURITY_FINDINGS.filter((f) => f.severity === "Critical" && f.status !== "Resolved").length;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time security, uptime, and performance ecosystem for <span className="font-semibold text-blue-500">{workspace.name}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] p-1 text-xs font-medium">
            {["24h", "7d", "30d", "90d"].map((r) => (
              <button
                key={r}
                onClick={() => setDateRange(r)}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  dateRange === r ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setExported(true);
              setTimeout(() => setExported(false), 2500);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3.5 py-2 text-xs font-semibold hover:border-blue-500/40"
          >
            <Download className="h-3.5 w-3.5" /> {exported ? "Summary Exported ✓" : "Export Summary"}
          </button>
        </div>
      </div>

      {/* Interactive 6-Step Client Onboarding Guide */}
      {showOnboarding && (
        <div className="surface-card p-5 space-y-3 border-blue-500/25">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">Quick Setup Progress (3 of 6 Completed)</h2>
              <p className="text-xs text-slate-500">Complete these steps to unlock full active defense, 2FA & agency white-labeling.</p>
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

      {/* Primary KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Monitored Websites"
          value={<AnimatedNumber value={WEBSITES.length} /> as unknown as string}
          trend={`${onlineCount} Online`}
          subtext={`${offlineCount} Offline · 1 Degraded`}
          icon={<Globe className="h-5 w-5" />}
          accent="blue"
        />
        <StatCard
          title="Overall Uptime"
          value={<AnimatedNumber value={99.64} decimals={2} suffix="%" /> as unknown as string}
          trend="+0.12%"
          subtext={`Range: ${dateRange}`}
          icon={<Activity className="h-5 w-5" />}
          accent="green"
        />
        <StatCard
          title="Security Risk Score"
          value={<AnimatedNumber value={82} suffix=" / 100" /> as unknown as string}
          trend={`${criticalVulns} Critical`}
          trendPositive={false}
          subtext="14 open findings"
          icon={<Shield className="h-5 w-5" />}
          accent="amber"
        />
        <StatCard
          title="Avg Response Time"
          value={<AnimatedNumber value={201} suffix=" ms" /> as unknown as string}
          trend="-18 ms"
          subtext="Performance score: 84"
          icon={<Gauge className="h-5 w-5" />}
          accent="cyan"
        />
      </div>

      {/* Live Global Telemetry Map & Streaming Events */}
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
              <p className="text-lg font-bold">3 Open</p>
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
              <p className="text-lg font-bold">{expiringSsl} Sites</p>
            </div>
          </div>
          <Link href="/dashboard/uptime" className="text-xs font-semibold text-blue-500 hover:underline">
            Inspect →
          </Link>
        </div>
        <div className="surface-card p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-500">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Checks Executed ({dateRange})</p>
              <p className="text-lg font-bold">142,890</p>
            </div>
          </div>
          <span className="text-xs font-mono text-emerald-500">6 Regions</span>
        </div>
      </div>

      {/* Charts & Health Distribution */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="surface-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold">Monitoring Activity & Response Latency</h2>
              <p className="text-xs text-slate-500">Global average HTTP response time (ms)</p>
            </div>
            <span className="rounded-lg bg-blue-500/10 px-2.5 py-1 text-xs font-mono text-blue-500">Live Telemetry</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONITORING_CHART_DATA}>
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
        </div>

        <div className="surface-card p-5 flex flex-col justify-between space-y-5">
          <div>
            <h2 className="text-sm font-bold">Website Health Distribution</h2>
            <p className="text-xs text-slate-500">Current operational status across workspace</p>
            <div className="mt-5 space-y-4">
              {[
                { label: "Healthy & Online", count: 4, pct: 67, color: "bg-emerald-500" },
                { label: "Degraded Performance", count: 1, pct: 17, color: "bg-amber-500" },
                { label: "Offline / Critical", count: 1, pct: 16, color: "bg-red-500" },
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
            <p className="text-xs font-bold text-cyan-500">AI Priority Recommendation</p>
            <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed">
              Renew SSL & block exposed <code className="font-mono text-red-400">/.env</code> on{" "}
              <span className="font-semibold">portal.orbitlogistics.net</span> first — this resolves 60% of your workspace risk.
            </p>
            <Link href="/dashboard/ai-assistant" className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:underline">
              Open AI Action Plan <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Latest Security Events & Recent Alerts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold">Latest Security Findings</h2>
            <Link href="/dashboard/security" className="text-xs font-semibold text-blue-500 hover:underline">
              View Security Center →
            </Link>
          </div>
          <div className="space-y-3">
            {SECURITY_FINDINGS.slice(0, 4).map((f) => (
              <div
                key={f.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 hover:border-blue-500/40 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <SeverityBadge severity={f.severity} />
                    <span className="font-mono text-[11px] text-slate-400">{f.domain}</span>
                  </div>
                  <p className="text-xs font-semibold truncate">{f.title}</p>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {f.detectedAt}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold">Recent Incidents & Alerts</h2>
            <Link href="/dashboard/incidents" className="text-xs font-semibold text-blue-500 hover:underline">
              Manage Incidents →
            </Link>
          </div>
          <div className="space-y-3">
            {INCIDENTS.map((inc) => (
              <div
                key={inc.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-blue-500">{inc.id}</span>
                    <StatusBadge status={inc.stage} />
                  </div>
                  <p className="text-xs font-semibold truncate">{inc.title}</p>
                  <p className="text-[11px] text-slate-500">{inc.website} · Assigned to {inc.assignee}</p>
                </div>
                <span className="text-[11px] font-mono text-slate-400 shrink-0">{inc.duration}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
