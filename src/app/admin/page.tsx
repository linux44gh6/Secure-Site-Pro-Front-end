"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Building2,
  Database,
  Globe,
  Loader2,
  RefreshCw,
  Server,
  ShieldAlert,
  Users,
} from "lucide-react";
import { StatCard } from "@/components/ui/Badges";
import { backendApi } from "@/lib/api";

interface AdminOverview {
  source: string;
  totalUsers: number;
  totalOrganizations: number;
  totalWebsites: number;
  totalIncidents: number;
  totalFindings: number;
  postgresHealth: string;
}

interface HealthData {
  databaseTopology?: {
    primaryWrite?: string;
    secondaryReadReplica?: string;
    disasterRecoveryStandby?: string;
  };
  workerEngine?: {
    redis?: string;
    queue?: string;
    jobs?: { waiting: number; active: number; completed: number; failed: number };
  };
  uptimeSeconds?: number;
}

export default function AdminOverviewPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [ovRes, hRes] = await Promise.all([
      backendApi.getAdminOverview(),
      backendApi.getHealth(),
    ]);
    if (!ovRes.ok) {
      setError(ovRes.error);
      setOverview(null);
    } else {
      setOverview(ovRes.data);
    }
    if (hRes.ok) {
      setHealth(hRes.data);
    } else {
      setHealth(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const db = health?.databaseTopology;
  const worker = health?.workerEngine;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Super Admin Control Center</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {overview?.source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real-time counts from PostgreSQL, 3-tier HA database status, and Redis BullMQ queue telemetry.
          </p>
        </div>
        <button
          onClick={loadAll}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-cyan-500/50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !overview ? (
        <div className="surface-card py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin text-cyan-500" />
          <p>Loading live Super Admin telemetry from PostgreSQL...</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Registered Users"
              value={String(overview?.totalUsers ?? 0)}
              trend="Live DB"
              subtext="PostgreSQL User table"
              icon={<Users className="h-5 w-5" />}
              accent="blue"
            />
            <StatCard
              title="Organizations"
              value={String(overview?.totalOrganizations ?? 0)}
              trend="Multi-tenant"
              subtext="Isolated workspaces"
              icon={<Building2 className="h-5 w-5" />}
              accent="cyan"
            />
            <StatCard
              title="Monitored Websites"
              value={String(overview?.totalWebsites ?? 0)}
              trend={`${overview?.totalFindings ?? 0} findings`}
              subtext="Active PostgreSQL records"
              icon={<Globe className="h-5 w-5" />}
              accent="green"
            />
            <StatCard
              title="Recorded Incidents"
              value={String(overview?.totalIncidents ?? 0)}
              trend={worker?.redis === "CONNECTED" ? "Worker Online" : "Worker Standby"}
              subtext={worker?.jobs ? `${worker.jobs.completed} jobs completed` : "BullMQ queue"}
              icon={<AlertTriangle className="h-5 w-5" />}
              accent="amber"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="surface-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold">Live Infrastructure Health</h2>
                <Link href="/admin/infrastructure" className="text-xs font-semibold text-cyan-500 hover:underline">
                  Full Topology →
                </Link>
              </div>
              <div className="space-y-3 text-xs">
                {[
                  {
                    name: "PostgreSQL Primary (:5532)",
                    status: db?.primaryWrite || overview?.postgresHealth || "UNKNOWN",
                    ok: db?.primaryWrite === "CONNECTED" || overview?.postgresHealth === "CONNECTED",
                    icon: Database,
                  },
                  {
                    name: "PostgreSQL Read Replica (:5533)",
                    status: db?.secondaryReadReplica || "UNKNOWN",
                    ok: db?.secondaryReadReplica === "CONNECTED",
                    icon: Database,
                  },
                  {
                    name: "PostgreSQL DR Standby (:5534)",
                    status: db?.disasterRecoveryStandby || "UNKNOWN",
                    ok: db?.disasterRecoveryStandby === "STANDBY_READY" || db?.disasterRecoveryStandby === "CONNECTED",
                    icon: Server,
                  },
                  {
                    name: "Redis 7 + BullMQ Queue",
                    status: worker?.redis || "UNKNOWN",
                    ok: worker?.redis === "CONNECTED",
                    icon: Activity,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-3"
                    >
                      <span className="flex items-center gap-2 font-medium">
                        <Icon className="h-4 w-4 text-cyan-500" /> {item.name}
                      </span>
                      <span className={`font-mono text-[11px] font-semibold ${item.ok ? "text-emerald-500" : "text-amber-500"}`}>
                        {item.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="surface-card p-5 space-y-4">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-cyan-500" /> Quick Admin Actions
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <Link
                  href="/admin/users"
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-cyan-500/50 transition-colors"
                >
                  <p className="font-bold">Manage Users</p>
                  <p className="mt-1 text-slate-500">View registered accounts, suspend or reactivate access.</p>
                </Link>
                <Link
                  href="/admin/infrastructure"
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-cyan-500/50 transition-colors"
                >
                  <p className="font-bold">BullMQ Worker Sweep</p>
                  <p className="mt-1 text-slate-500">Inspect queue depth and trigger monitoring checks.</p>
                </Link>
                <Link
                  href="/dashboard/audit-logs"
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-cyan-500/50 transition-colors"
                >
                  <p className="font-bold">Audit Logs</p>
                  <p className="mt-1 text-slate-500">Review immutable workspace security events.</p>
                </Link>
                <Link
                  href="/dashboard"
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-cyan-500/50 transition-colors"
                >
                  <p className="font-bold">Customer Dashboard</p>
                  <p className="mt-1 text-slate-500">Return to live workspace monitoring view.</p>
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
