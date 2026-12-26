"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, AlertOctagon, Camera, CheckCircle2, Eye, FileDiff, Loader2, ShieldAlert } from "lucide-react";
import { backendApi, type LiveWebsite } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";
import { StatusBadge } from "@/components/ui/Badges";

interface ChangeEvent {
  id: string;
  websiteId: string;
  domain: string;
  type: string;
  diffPct: string;
  status: string;
  detectedAt: string;
  beforeSnippet: string;
  afterSnippet: string;
}

export default function ChangeDetectionPage() {
  const { workspace } = useApp();
  const [sites, setSites] = useState<LiveWebsite[]>([]);
  const [selectedSiteId, setSelectedSiteId] = useState("");
  const [changes, setChanges] = useState<ChangeEvent[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [sitesRes, changesRes] = await Promise.all([
      backendApi.getWebsites(workspace.id),
      backendApi.getChanges(workspace.id),
    ]);
    if (sitesRes.ok) {
      const list = sitesRes.data.websites || [];
      setSites(list);
      setSelectedSiteId((prev) => (prev && list.some((s) => s.id === prev) ? prev : list[0]?.id || ""));
    }
    if (!changesRes.ok) {
      setError(changesRes.error);
      setChanges([]);
    } else {
      const list = changesRes.data.changes || [];
      setChanges(list);
      setSelectedId((prev) => (prev && list.some((c: ChangeEvent) => c.id === prev) ? prev : list[0]?.id || ""));
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCapture = async () => {
    if (!selectedSiteId) return;
    setCapturing(true);
    setError(null);
    const res = await backendApi.captureChangeSnapshot(selectedSiteId, workspace.id);
    setCapturing(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setChanges((prev) => [res.data.snapshot, ...prev]);
    setSelectedId(res.data.snapshot.id);
  };

  const markStatus = async (id: string, status: string) => {
    const res = await backendApi.updateChangeStatus(id, status, workspace.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setChanges((prev) => prev.map((c) => (c.id === id ? { ...c, status: status.toUpperCase() } : c)));
  };

  const selected = changes.find((c) => c.id === selectedId) || changes[0] || null;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <FileDiff className="h-5 w-5 text-cyan-500" /> Website Change Detection
            </h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              PostgreSQL Live
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Capture real live HTML SHA-256 baseline snapshots and detect unauthorized defacement or script injections.
          </p>
        </div>
        {sites.length > 0 && (
          <div className="flex items-center gap-2">
            <select
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3 py-2 text-xs font-mono outline-none"
            >
              {sites.map((s) => (
                <option key={s.id} value={s.id}>{s.domain}</option>
              ))}
            </select>
            <button
              onClick={handleCapture}
              disabled={capturing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
            >
              {capturing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
              {capturing ? "Capturing..." : "Capture Live Snapshot"}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="surface-card py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
          <p>Loading live change snapshots from PostgreSQL...</p>
        </div>
      ) : changes.length === 0 ? (
        <div className="surface-card py-16 text-center space-y-2 text-xs text-slate-400">
          <FileDiff className="h-7 w-7 text-slate-500 mx-auto" />
          <p className="font-semibold text-slate-300">No snapshots captured yet</p>
          <p>Select a workspace website above and click Capture Live Snapshot to record its first SHA-256 baseline.</p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-3">
            {changes.map((chg) => (
              <button
                key={chg.id}
                onClick={() => setSelectedId(chg.id)}
                className={`w-full text-left surface-card p-4 space-y-2 transition-all ${
                  selected?.id === chg.id ? "border-blue-500 ring-1 ring-blue-500/40" : "hover:border-blue-500/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-cyan-400">{chg.domain}</span>
                  <StatusBadge status={chg.status === "APPROVED" ? "Resolved" : chg.status === "FLAGGED" ? "Critical" : "Pending"} />
                </div>
                <p className="text-xs font-bold">{chg.type}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span>{chg.diffPct}</span>
                  <span>{new Date(chg.detectedAt).toLocaleTimeString()}</span>
                </div>
              </button>
            ))}
          </div>

          {selected && (
            <div className="lg:col-span-3 surface-card p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h2 className="text-base font-bold">{selected.domain} — {selected.type}</h2>
                  <p className="text-xs text-slate-500">Captured {new Date(selected.detectedAt).toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => markStatus(selected.id, "APPROVED")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve Baseline
                  </button>
                  <button
                    onClick={() => markStatus(selected.id, "FLAGGED")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-600/15 border border-red-500/30 px-3.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-600 hover:text-white transition-colors"
                  >
                    <AlertOctagon className="h-3.5 w-3.5" /> Flag Defacement
                  </button>
                </div>
              </div>

              <div className="grid gap-4">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-emerald-500" /> Previous Baseline (Before)
                  </p>
                  <pre className="rounded-xl bg-slate-950 border border-emerald-500/20 p-4 font-mono text-[11px] text-emerald-400 overflow-x-auto whitespace-pre-wrap break-all">
                    {selected.beforeSnippet}
                  </pre>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <ShieldAlert className="h-3.5 w-3.5 text-cyan-400" /> Live Snapshot (After)
                  </p>
                  <pre className="rounded-xl bg-slate-950 border border-cyan-500/30 p-4 font-mono text-[11px] text-cyan-300 overflow-x-auto whitespace-pre-wrap break-all">
                    {selected.afterSnippet}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
