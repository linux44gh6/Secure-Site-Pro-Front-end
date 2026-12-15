"use client";

import React, { useState } from "react";
import { AlertOctagon, CheckCircle2, Eye, FileDiff, ShieldAlert } from "lucide-react";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badges";

interface ChangeEvent {
  id: string;
  domain: string;
  type: "Visual Defacement Check" | "Script Injection Drift" | "HTML Content Change";
  diffPct: string;
  severity: "Critical" | "High" | "Low";
  status: "Pending Review" | "Approved" | "Flagged";
  detectedAt: string;
  beforeSnippet: string;
  afterSnippet: string;
}

const INITIAL_CHANGES: ChangeEvent[] = [
  {
    id: "CHG-301",
    domain: "luminastudio.design",
    type: "Script Injection Drift",
    diffPct: "1.8% DOM change",
    severity: "Critical",
    status: "Pending Review",
    detectedAt: "32 mins ago",
    beforeSnippet: `<script src="https://cdn.luminastudio.design/app.v2.js" defer></script>`,
    afterSnippet: `<script src="https://cdn.luminastudio.design/app.v2.js" defer></script>\n<script src="https://unknown-cdn-tracker.xyz/inject.min.js"></script>`,
  },
  {
    id: "CHG-299",
    domain: "shop.apexcommerce.io",
    type: "Visual Defacement Check",
    diffPct: "4.2% pixel delta",
    severity: "Low",
    status: "Approved",
    detectedAt: "4 hours ago",
    beforeSnippet: `<h1 class="hero-title">Autumn Collection — Up to 25% Off</h1>`,
    afterSnippet: `<h1 class="hero-title">Winter Holiday Sale — Up to 40% Off</h1>`,
  },
  {
    id: "CHG-295",
    domain: "app.finpulse.com",
    type: "HTML Content Change",
    diffPct: "0.9% header change",
    severity: "High",
    status: "Pending Review",
    detectedAt: "Yesterday",
    beforeSnippet: `<meta http-equiv="Content-Security-Policy" content="default-src 'self'">`,
    afterSnippet: `<!-- CSP meta tag removed during staging merge -->`,
  },
];

export default function ChangeDetectionPage() {
  const [changes, setChanges] = useState<ChangeEvent[]>(INITIAL_CHANGES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_CHANGES[0].id);

  const selected = changes.find((c) => c.id === selectedId) || changes[0];

  const markStatus = (id: string, status: ChangeEvent["status"]) => {
    setChanges((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FileDiff className="h-5 w-5 text-cyan-500" /> Website Change Detection & Visual Diff
          </h1>
          <p className="text-xs text-slate-500">
            Detect unauthorized defacement, injected third-party scripts, and unexpected DOM changes before your clients notice.
          </p>
        </div>
        <span className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-500">
          Visual & DOM Snapshots Active
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Left List */}
        <div className="lg:col-span-2 space-y-3">
          {changes.map((chg) => (
            <button
              key={chg.id}
              onClick={() => setSelectedId(chg.id)}
              className={`w-full text-left surface-card p-4 space-y-2 transition-all ${
                selected.id === chg.id ? "border-blue-500 ring-1 ring-blue-500/40" : "hover:border-blue-500/30"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <SeverityBadge severity={chg.severity} />
                <StatusBadge status={chg.status === "Approved" ? "Resolved" : chg.status === "Flagged" ? "Critical" : "Pending"} />
              </div>
              <p className="text-xs font-bold">{chg.type}</p>
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>{chg.domain}</span>
                <span>{chg.diffPct}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Right Side-by-Side Diff Viewer */}
        <div className="lg:col-span-3 surface-card p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <span className="font-mono text-xs text-blue-500 font-bold">{selected.id}</span>
              <h2 className="text-base font-bold">{selected.domain} — {selected.type}</h2>
              <p className="text-xs text-slate-500">Detected {selected.detectedAt} · {selected.diffPct}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => markStatus(selected.id, "Approved")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Approve Baseline
              </button>
              <button
                onClick={() => markStatus(selected.id, "Flagged")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600/15 border border-red-500/30 px-3.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-600 hover:text-white transition-colors"
              >
                <AlertOctagon className="h-3.5 w-3.5" /> Flag Defacement
              </button>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-emerald-500" /> Verified Baseline (Before)
              </p>
              <pre className="rounded-xl bg-slate-950 border border-emerald-500/20 p-4 font-mono text-[11px] text-emerald-400 overflow-x-auto whitespace-pre-wrap">
                {selected.beforeSnippet}
              </pre>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-red-500" /> Live Snapshot (After)
              </p>
              <pre className="rounded-xl bg-slate-950 border border-red-500/30 p-4 font-mono text-[11px] text-red-400 overflow-x-auto whitespace-pre-wrap">
                {selected.afterSnippet}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
