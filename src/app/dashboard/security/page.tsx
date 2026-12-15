"use client";

import React, { useState } from "react";
import { CheckCircle2, FileWarning, Lock, Shield, ShieldAlert, X } from "lucide-react";
import { SECURITY_FINDINGS, type SecurityFinding } from "@/lib/mock-data";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badges";

export default function SecurityCenterPage() {
  const [findings, setFindings] = useState<SecurityFinding[]>(SECURITY_FINDINGS);
  const [selected, setSelected] = useState<SecurityFinding | null>(null);
  const [category, setCategory] = useState("All");

  const categories = ["All", "OWASP", "Exposed Files", "SSL/TLS", "Headers", "File Integrity", "DNS"];
  const filtered = findings.filter((f) => category === "All" || f.category === category);

  const updateStatus = (id: string, status: SecurityFinding["status"]) => {
    setFindings((prev) => prev.map((f) => (f.id === id ? { ...f, status } : f)));
    if (selected?.id === id) setSelected({ ...selected, status });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Security Center</h1>
          <p className="text-xs text-slate-500">
            Continuous risk assessment, malware indicators, security headers, DNS security, and file integrity monitoring.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-blue-500/30 bg-blue-500/10 px-4 py-2.5">
          <Shield className="h-5 w-5 text-blue-500" />
          <div>
            <p className="text-[10px] uppercase font-semibold text-blue-400">Workspace Security Score</p>
            <p className="text-lg font-extrabold text-blue-500">82 / 100</p>
          </div>
        </div>
      </div>

      {/* Security Submodules Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "HTTP Security Headers", value: "4/6 Compliant", sub: "CSP & HSTS checks", icon: Shield, color: "text-blue-500" },
          { title: "Malware & File Integrity", value: "1 Drift Alert", sub: "Authorized agent active", icon: FileWarning, color: "text-amber-500" },
          { title: "HTTPS & TLS Posture", value: "1 Expired Cert", sub: "TLS 1.3 enforced on 5 sites", icon: Lock, color: "text-red-500" },
          { title: "DNS Security (DNSSEC)", value: "96% Healthy", sub: "SPF, DKIM & DMARC monitored", icon: CheckCircle2, color: "text-emerald-500" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="surface-card p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">{card.title}</span>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </div>
              <p className="mt-2 text-lg font-bold">{card.value}</p>
              <p className="text-[11px] text-slate-400">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${
              category === cat
                ? "bg-blue-600 text-white border-blue-600"
                : "border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Findings Table */}
      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Finding</th>
              <th className="px-4 py-3">Website</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Assignee</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((f) => (
              <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                <td className="px-4 py-3.5"><SeverityBadge severity={f.severity} /></td>
                <td className="px-4 py-3.5 max-w-sm">
                  <p className="font-semibold text-slate-900 dark:text-white">{f.title}</p>
                  <p className="text-[11px] text-slate-400">{f.id} · Detected {f.detectedAt}</p>
                </td>
                <td className="px-4 py-3.5 font-mono text-[11px]">{f.domain}</td>
                <td className="px-4 py-3.5">{f.category}</td>
                <td className="px-4 py-3.5">{f.assignee}</td>
                <td className="px-4 py-3.5"><StatusBadge status={f.status} /></td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    onClick={() => setSelected(f)}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 font-medium hover:border-blue-500/50 hover:text-blue-500"
                  >
                    Inspect Evidence
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Finding Evidence Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-[#0c1427] border-l border-slate-200 dark:border-slate-800 p-6 overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={selected.severity} />
                  <span className="font-mono text-xs text-slate-400">{selected.id}</span>
                </div>
                <h2 className="text-base font-bold">{selected.title}</h2>
              </div>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-400 uppercase text-[10px]">Description</p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-300">{selected.description}</p>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-400 uppercase text-[10px]">Verified Evidence (Confidence: {selected.confidence}%)</p>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 font-mono text-[11px] text-cyan-400 break-all">
                {selected.evidence}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-400 uppercase text-[10px]">Recommended Solution</p>
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-emerald-600 dark:text-emerald-300 leading-relaxed">
                {selected.recommendation}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-400 uppercase text-[10px]">Update Finding Workflow Status</p>
              <div className="grid grid-cols-2 gap-2">
                {(["Open", "Investigating", "Resolved", "Accepted Risk"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => updateStatus(selected.id, st)}
                    className={`rounded-xl border py-2 text-xs font-semibold ${
                      selected.status === st
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-slate-200 dark:border-slate-800 hover:border-blue-500/40"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
