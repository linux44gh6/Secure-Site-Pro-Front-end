"use client";

import React, { useState } from "react";
import { CheckCircle2, Gauge, Monitor, SearchCheck, Smartphone, AlertTriangle } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { WEBSITES } from "@/lib/mock-data";

export default function PerformancePage() {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");

  const chartData = WEBSITES.map((w) => ({
    name: w.name.split(" ")[0],
    score: device === "desktop" ? w.performanceScore : Math.max(45, w.performanceScore - 9),
  }));

  const seoChecks = [
    { label: "XML Sitemap & Robots.txt Valid", status: "Passed", detail: "6/6 sites indexed" },
    { label: "Broken Links & 404 Monitoring", status: "3 Broken Links", detail: "Detected on app.finpulse.com" },
    { label: "Meta Titles, Descriptions & Canonicals", status: "Passed", detail: "98% coverage" },
    { label: "Mixed Content & Redirect Chains", status: "1 Warning", detail: "2-hop redirect on orbitlogistics.net" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Performance & Technical SEO</h1>
          <p className="text-xs text-slate-500">Core Web Vitals (LCP, INP, CLS), speed trends, and technical SEO health checks.</p>
        </div>
        <div className="flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] p-1 text-xs font-semibold">
          <button
            onClick={() => setDevice("desktop")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
              device === "desktop" ? "bg-blue-600 text-white" : "text-slate-500"
            }`}
          >
            <Monitor className="h-3.5 w-3.5" /> Desktop
          </button>
          <button
            onClick={() => setDevice("mobile")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
              device === "mobile" ? "bg-blue-600 text-white" : "text-slate-500"
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" /> Mobile
          </button>
        </div>
      </div>

      {/* Core Web Vitals Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Avg Largest Contentful Paint (LCP)</p>
          <p className="mt-1 text-3xl font-extrabold text-emerald-500">{device === "desktop" ? "1.6s" : "2.2s"}</p>
          <p className="mt-1 text-xs text-slate-400">Good (≤ 2.5s target)</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Avg Interaction to Next Paint (INP)</p>
          <p className="mt-1 text-3xl font-extrabold text-cyan-400">{device === "desktop" ? "112 ms" : "164 ms"}</p>
          <p className="mt-1 text-xs text-slate-400">Good (≤ 200ms target)</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Avg Cumulative Layout Shift (CLS)</p>
          <p className="mt-1 text-3xl font-extrabold text-blue-500">{device === "desktop" ? "0.04" : "0.07"}</p>
          <p className="mt-1 text-xs text-slate-400">Good (≤ 0.1 target)</p>
        </div>
      </div>

      {/* Comparison Chart + SEO Health */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-5">
          <h2 className="text-sm font-bold flex items-center gap-2 mb-4">
            <Gauge className="h-4 w-4 text-blue-500" /> Website Performance Comparison ({device})
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0c1427", borderColor: "#1e293b", borderRadius: "10px", fontSize: "12px" }}
                />
                <Bar dataKey="score" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5 space-y-4">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <SearchCheck className="h-4 w-4 text-emerald-500" /> Technical SEO & Website Health
          </h2>
          <div className="space-y-3">
            {seoChecks.map((c) => (
              <div key={c.label} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs">
                <div>
                  <p className="font-semibold">{c.label}</p>
                  <p className="text-[11px] text-slate-400">{c.detail}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    c.status === "Passed" ? "bg-emerald-500/15 text-emerald-500" : "bg-amber-500/15 text-amber-500"
                  }`}
                >
                  {c.status === "Passed" ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
