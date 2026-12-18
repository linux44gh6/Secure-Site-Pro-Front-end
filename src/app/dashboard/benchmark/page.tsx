"use client";

import React, { useState } from "react";
import { Download, Plus, Trophy } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const INITIAL_BENCH = [
  { name: "shop.apexcommerce.io (You)", security: 94, performance: 92, lcp: "1.4s", ssl: "A+" },
  { name: "rivalstore.com", security: 72, performance: 78, lcp: "2.8s", ssl: "A" },
  { name: "fastcart.io", security: 81, performance: 85, lcp: "2.1s", ssl: "A" },
  { name: "megashop.co", security: 64, performance: 69, lcp: "3.5s", ssl: "B" },
];

export default function BenchmarkPage() {
  const [rows, setRows] = useState(INITIAL_BENCH);
  const [compUrl, setCompUrl] = useState("");
  const [exported, setExported] = useState(false);

  const addCompetitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compUrl.trim()) return;
    const domain = compUrl.trim().replace(/^https?:\/\//, "").split("/")[0];
    setRows([
      ...rows,
      {
        name: domain,
        security: Math.floor(65 + Math.random() * 25),
        performance: Math.floor(68 + Math.random() * 22),
        lcp: `${(1.8 + Math.random() * 1.6).toFixed(1)}s`,
        ssl: "A",
      },
    ]);
    setCompUrl("");
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" /> Competitor Speed & Security Benchmark
          </h1>
          <p className="text-xs text-slate-500">
            Compare your client&apos;s public uptime, Core Web Vitals, SSL grade, and security posture against competitors.
          </p>
        </div>
        <button
          onClick={() => {
            setExported(true);
            setTimeout(() => setExported(false), 2500);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <Download className="h-3.5 w-3.5" /> {exported ? "Agency Pitch PDF Ready ✓" : "Export Agency Pitch PDF"}
        </button>
      </div>

      <form onSubmit={addCompetitor} className="surface-card p-4 flex flex-wrap gap-3">
        <input
          value={compUrl}
          onChange={(e) => setCompUrl(e.target.value)}
          placeholder="Add competitor public domain (e.g. competitor.com)"
          className="flex-1 min-w-[220px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 font-mono text-xs outline-none focus:border-blue-500"
        />
        <button className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500">
          <Plus className="h-3.5 w-3.5" /> Benchmark Competitor
        </button>
      </form>

      <div className="surface-card p-5">
        <h2 className="text-sm font-bold mb-4">Security vs Performance Benchmark</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
              <Tooltip contentStyle={{ backgroundColor: "#0c1427", borderColor: "#1e293b", borderRadius: "10px", fontSize: "12px" }} />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="security" name="Security Score" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="performance" name="Performance Score" fill="#06b6d4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Website</th>
              <th className="px-4 py-3">Security Score</th>
              <th className="px-4 py-3">Perf Score</th>
              <th className="px-4 py-3">LCP Speed</th>
              <th className="px-4 py-3">SSL Grade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {rows.map((r) => (
              <tr key={r.name} className={r.name.includes("(You)") ? "bg-blue-500/5" : ""}>
                <td className="px-4 py-3.5 font-mono font-semibold">{r.name}</td>
                <td className="px-4 py-3.5 font-mono font-bold text-blue-500">{r.security}/100</td>
                <td className="px-4 py-3.5 font-mono font-bold text-cyan-400">{r.performance}/100</td>
                <td className="px-4 py-3.5 font-mono">{r.lcp}</td>
                <td className="px-4 py-3.5 font-bold text-emerald-500">{r.ssl}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
