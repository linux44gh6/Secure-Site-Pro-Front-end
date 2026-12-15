"use client";

import React from "react";
import { Activity, Building2, CreditCard, Database, Globe, Server, Users } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { StatCard } from "@/components/ui/Badges";
import { ADMIN_STATS, REVENUE_GROWTH } from "@/lib/mock-data";

export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Super Admin Control Center</h1>
        <p className="text-xs text-slate-500">
          Global SaaS business metrics, multi-tenant organizations, subscription revenue, and monitoring worker infrastructure.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Monthly Recurring Revenue"
          value={`$${ADMIN_STATS.mrr.toLocaleString()}`}
          trend="+7.8% MoM"
          subtext={`ARR: $${(ADMIN_STATS.arr / 1000000).toFixed(2)}M`}
          icon={<CreditCard className="h-5 w-5" />}
          accent="green"
        />
        <StatCard
          title="Registered Users"
          value={ADMIN_STATS.totalUsers.toLocaleString()}
          trend="+1,520 this mo"
          subtext={`${ADMIN_STATS.activeUsers.toLocaleString()} active`}
          icon={<Users className="h-5 w-5" />}
          accent="blue"
        />
        <StatCard
          title="Organizations & Sites"
          value={ADMIN_STATS.totalOrgs.toLocaleString()}
          trend={`${ADMIN_STATS.totalWebsites.toLocaleString()} sites`}
          subtext="Strict tenant isolation"
          icon={<Building2 className="h-5 w-5" />}
          accent="cyan"
        />
        <StatCard
          title="Active Monitoring Workers"
          value={`${ADMIN_STATS.activeWorkers} / 48`}
          trend={`${ADMIN_STATS.avgExecMs}ms avg`}
          subtext={`Queue: ${ADMIN_STATS.queueLength} jobs`}
          icon={<Server className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="surface-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold">MRR Growth Trajectory</h2>
              <p className="text-xs text-slate-500">Last 6 months recurring SaaS revenue (USD)</p>
            </div>
            <span className="text-xs font-mono text-emerald-500">Churn: {ADMIN_STATS.churnRate}%</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_GROWTH}>
                <defs>
                  <linearGradient id="mrrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: "#0c1427", borderColor: "#1e293b", borderRadius: "10px", fontSize: "12px" }} />
                <Area type="monotone" dataKey="mrr" stroke="#06b6d4" strokeWidth={2.5} fill="url(#mrrGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5 space-y-4">
          <h2 className="text-sm font-bold">Infrastructure Health</h2>
          <div className="space-y-3 text-xs">
            {[
              { name: "PostgreSQL Multi-Tenant Cluster", status: "Healthy (14ms)", icon: Database },
              { name: "Redis Queue & Tenant Cache", status: "Healthy (2ms)", icon: Activity },
              { name: "Global Monitoring Nodes (6)", status: "100% Online", icon: Globe },
              { name: "Email & Webhook Delivery", status: "99.94% Delivered", icon: Server },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.name} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  <span className="flex items-center gap-2 font-medium">
                    <Icon className="h-4 w-4 text-cyan-500" /> {item.name}
                  </span>
                  <span className="font-mono text-[11px] text-emerald-500">{item.status}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
