"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Loader2,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badges";

interface LiveIncident {
  id: string;
  title: string;
  website: string;
  severity: string;
  stage: string;
  summary: string;
  startedAt: string;
  resolvedAt: string | null;
}

export default function IncidentsPage() {
  const { workspace } = useApp();
  const [incidents, setIncidents] = useState<LiveIncident[]>([]);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create Modal
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [website, setWebsite] = useState("");
  const [severity, setSeverity] = useState("High");
  const [summary, setSummary] = useState("");
  const [creating, setCreating] = useState(false);

  // Live Webhook Alert Test
  const [webhookUrl, setWebhookUrl] = useState("");
  const [sendingHook, setSendingHook] = useState(false);
  const [hookNotice, setHookNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadIncidents = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getIncidents(workspace.id);
    if (!res.ok) {
      setError(res.error);
      setIncidents([]);
    } else {
      setIncidents(res.data.incidents || []);
      setSource(res.data.source || "");
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  const createManualIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !website.trim()) return;
    setCreating(true);
    setError(null);
    const res = await backendApi.createIncident(
      {
        title: title.trim(),
        website: website.trim(),
        severity,
        summary: summary.trim(),
      },
      workspace.id
    );
    setCreating(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setIncidents((prev) => [res.data.incident, ...prev]);
    setTitle("");
    setWebsite("");
    setSummary("");
    setShowCreate(false);
  };

  const advanceStage = async (id: string, stage: string) => {
    const res = await backendApi.updateIncidentStage(id, stage, workspace.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setIncidents((prev) => prev.map((i) => (i.id === id ? res.data.incident : i)));
  };

  const removeIncident = async (id: string) => {
    const res = await backendApi.deleteIncident(id, workspace.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setIncidents((prev) => prev.filter((i) => i.id !== id));
  };

  const testWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!webhookUrl.trim()) return;
    setSendingHook(true);
    setHookNotice(null);
    const res = await backendApi.sendTestWebhook(webhookUrl.trim(), `SecureSitePro alert test from ${workspace.name}`, workspace.id);
    setSendingHook(false);
    if (!res.ok) {
      setHookNotice({ type: "error", text: res.error });
      return;
    }
    setHookNotice({
      type: res.data.delivered ? "success" : "error",
      text: res.data.delivered
        ? `Webhook delivered to ${res.data.target} (HTTP ${res.data.statusCode}).`
        : `Webhook returned HTTP ${res.data.statusCode} from ${res.data.target}.`,
    });
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Alerts & Incident Management</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Track real incident lifecycles (Detected → Investigating → Resolved) and test live Slack/Discord/Webhook alert delivery.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadIncidents}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-blue-500/50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" /> Create Incident
          </button>
        </div>
      </div>

      {/* Live Webhook Alert Tester */}
      <form onSubmit={testWebhook} className="surface-card p-5 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <BellRing className="h-4 w-4 text-blue-500" /> Test Live Alert Webhook (Slack / Discord / Custom)
        </h2>
        <div className="flex flex-wrap gap-2">
          <input
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://hooks.slack.com/... or https://discord.com/api/webhooks/..."
            className="flex-1 min-w-[240px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs font-mono outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={sendingHook || !webhookUrl.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
          >
            {sendingHook ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Send Test Alert
          </button>
        </div>
        {hookNotice && (
          <p className={`text-xs font-mono ${hookNotice.type === "success" ? "text-emerald-500" : "text-red-400"}`}>
            {hookNotice.text}
          </p>
        )}
      </form>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Incident List */}
      {loading ? (
        <div className="surface-card py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
          <p>Loading incidents from PostgreSQL...</p>
        </div>
      ) : incidents.length === 0 ? (
        <div className="surface-card py-16 text-center space-y-2 text-xs text-slate-400">
          <CheckCircle2 className="h-7 w-7 text-emerald-500 mx-auto" />
          <p className="font-semibold text-slate-300">Zero incidents recorded</p>
          <p>Create a manual incident above or wait for automated downtime alerts.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc) => (
            <div key={inc.id} className="surface-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <SeverityBadge severity={inc.severity} />
                  <StatusBadge status={inc.stage} />
                  <span className="font-mono text-xs text-cyan-400">{inc.website}</span>
                </div>
                <h3 className="text-sm font-bold">{inc.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{inc.summary}</p>
                <p className="text-[11px] text-slate-400">
                  Started: {new Date(inc.startedAt).toLocaleString()}
                  {inc.resolvedAt && ` · Resolved: ${new Date(inc.resolvedAt).toLocaleString()}`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {inc.stage !== "Resolved" && inc.stage !== "Closed" ? (
                  <>
                    <button
                      onClick={() => advanceStage(inc.id, "INVESTIGATING")}
                      className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-500"
                    >
                      Investigate
                    </button>
                    <button
                      onClick={() => advanceStage(inc.id, "RESOLVED")}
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
                <button
                  onClick={() => removeIncident(inc.id)}
                  title="Delete incident"
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-2 text-slate-400 hover:border-red-500/50 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <form onSubmit={createManualIncident} className="w-full max-w-md surface-card p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Create Incident</h2>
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
                placeholder="domain.com"
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 font-mono text-xs"
                required
              />
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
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
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Create Incident
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
