"use client";

import React, { useState } from "react";
import { AlertTriangle, BellRing, CheckCircle2 } from "lucide-react";
import { INCIDENTS, type Incident } from "@/lib/mock-data";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badges";

const CHANNELS = [
  { name: "Email", active: true },
  { name: "Slack", active: true },
  { name: "Discord", active: true },
  { name: "Telegram", active: true },
  { name: "Webhooks", active: true },
  { name: "SMS On-Call", active: false },
];

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>(INCIDENTS);

  const advanceStage = (id: string, next: Incident["stage"]) => {
    setIncidents((prev) => prev.map((i) => (i.id === id ? { ...i, stage: next } : i)));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Alerts & Incident Management</h1>
        <p className="text-xs text-slate-500">
          Unified incident lifecycle (Detected → Alerted → Investigating → Resolved → Closed) with multi-channel escalation.
        </p>
      </div>

      {/* Notification Channels */}
      <div className="surface-card p-5 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <BellRing className="h-4 w-4 text-blue-500" /> Connected Notification Channels
        </h2>
        <div className="flex flex-wrap gap-2">
          {CHANNELS.map((ch) => (
            <span
              key={ch.name}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${
                ch.active
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                  : "border-slate-200 dark:border-slate-800 text-slate-400"
              }`}
            >
              {ch.name} {ch.active ? "● Active" : "○ Off"}
            </span>
          ))}
        </div>
      </div>

      {/* Incident List */}
      <div className="space-y-3">
        {incidents.map((inc) => (
          <div key={inc.id} className="surface-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-bold text-blue-500">{inc.id}</span>
                <SeverityBadge severity={inc.severity} />
                <StatusBadge status={inc.stage} />
                <span className="font-mono text-xs text-slate-400">{inc.website}</span>
              </div>
              <h3 className="text-sm font-bold">{inc.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{inc.summary}</p>
              <p className="text-[11px] text-slate-400">
                Started: {inc.startedAt} · Duration: {inc.duration} · Assignee: {inc.assignee} · Channels: {inc.channels.join(", ")}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {inc.stage !== "Resolved" && inc.stage !== "Closed" ? (
                <>
                  <button
                    onClick={() => advanceStage(inc.id, "Investigating")}
                    className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-500"
                  >
                    Acknowledge
                  </button>
                  <button
                    onClick={() => advanceStage(inc.id, "Resolved")}
                    className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    Mark Resolved
                  </button>
                </>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                  <CheckCircle2 className="h-4 w-4" /> Resolved
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
