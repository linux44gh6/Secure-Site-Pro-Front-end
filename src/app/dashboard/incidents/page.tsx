"use client";

import React, { useState } from "react";
import { BellRing, CheckCircle2, Plus, X } from "lucide-react";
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
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [website, setWebsite] = useState("shop.apexcommerce.io");
  const [severity, setSeverity] = useState<Incident["severity"]>("High");
  const [summary, setSummary] = useState("");

  const advanceStage = (id: string, next: Incident["stage"]) => {
    setIncidents((prev) => prev.map((i) => (i.id === id ? { ...i, stage: next } : i)));
  };

  const createManualIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIncidents([
      {
        id: `INC-${Math.floor(410 + Math.random() * 90)}`,
        title: title.trim(),
        website,
        severity,
        stage: "Detected",
        startedAt: "Just now",
        duration: "1m",
        assignee: "Milon Hossain",
        channels: ["Slack", "Email"],
        summary: summary.trim() || "Manually logged incident for investigation and root-cause tracking.",
      },
      ...incidents,
    ]);
    setTitle("");
    setSummary("");
    setShowCreate(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Alerts & Incident Management</h1>
          <p className="text-xs text-slate-500">
            Automatic & manual incident creation, lifecycle tracking (Detected → Alerted → Investigating → Resolved → Closed), and root-cause notes.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" /> Create Manual Incident
        </button>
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

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <form onSubmit={createManualIncident} className="w-full max-w-md surface-card p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Create Manual Incident</h2>
              <button type="button" onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Incident title (e.g. Payment Gateway Timeout)"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs outline-none focus:border-blue-500"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 font-mono text-xs"
              />
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Incident["severity"])}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#081020] px-3 py-2 text-xs"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Root cause / initial investigation notes..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent p-3 text-xs outline-none focus:border-blue-500"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white">
                Create Incident
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
