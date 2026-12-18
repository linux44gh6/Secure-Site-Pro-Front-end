"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  Bell,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Layers,
  Lock,
  Plus,
  Radio,
  Wrench,
  X,
} from "lucide-react";
import { LivePulseDot } from "@/components/ui/MotionWidgets";

interface StatusPageItem {
  id: string;
  title: string;
  customDomain: string;
  visibility: "Public" | "Private";
  uptime90d: string;
  components: number;
  subscribers: number;
  maintenanceNotice: string | null;
  status: "Operational" | "Maintenance";
}

const INITIAL_PAGES: StatusPageItem[] = [
  {
    id: "sp-1",
    title: "ABC Digital Services",
    customDomain: "status.abcdigital.agency",
    visibility: "Public",
    uptime90d: "99.98%",
    components: 6,
    subscribers: 342,
    maintenanceNotice: "Scheduled DB index optimization — Dec 20, 02:00 UTC (Zero downtime)",
    status: "Operational",
  },
  {
    id: "sp-2",
    title: "FinPulse Enterprise SLA",
    customDomain: "status.finpulse.com",
    visibility: "Private",
    uptime90d: "99.94%",
    components: 4,
    subscribers: 48,
    maintenanceNotice: null,
    status: "Operational",
  },
];

export default function StatusPagesManager() {
  const [pages, setPages] = useState<StatusPageItem[]>(INITIAL_PAGES);
  const [showCreate, setShowCreate] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState("");
  const [visibility, setVisibility] = useState<"Public" | "Private">("Public");

  const copyUrl = (id: string, url: string) => {
    navigator.clipboard?.writeText(`https://${url}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const createPage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setPages([
      {
        id: `sp-${Date.now()}`,
        title: title.trim(),
        customDomain: domain.trim() || `status.${title.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com`,
        visibility,
        uptime90d: "100.00%",
        components: 3,
        subscribers: 0,
        maintenanceNotice: null,
        status: "Operational",
      },
      ...pages,
    ]);
    setTitle("");
    setDomain("");
    setShowCreate(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
            <Radio className="h-5 w-5 text-emerald-500" /> Status Pages
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Publish branded public or private reliability hubs for your websites, APIs, and scheduled maintenance.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-colors"
        >
          <Plus className="h-4 w-4" /> New Status Page
        </button>
      </div>

      {/* Clean KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="surface-card p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-500">Global Status</p>
            <p className="mt-1 text-sm font-bold text-emerald-500 flex items-center gap-2">
              <LivePulseDot color="emerald" /> All Operational
            </p>
          </div>
          <Activity className="h-4 w-4 text-emerald-500/70" />
        </div>
        <div className="surface-card p-4">
          <p className="text-[11px] text-slate-500">Active Status Pages</p>
          <p className="mt-1 text-xl font-bold">{pages.length}</p>
        </div>
        <div className="surface-card p-4">
          <p className="text-[11px] text-slate-500">Avg 90-Day Uptime</p>
          <p className="mt-1 text-xl font-bold text-cyan-400 font-mono">99.96%</p>
        </div>
        <div className="surface-card p-4">
          <p className="text-[11px] text-slate-500">Total Subscribers</p>
          <p className="mt-1 text-xl font-bold">{pages.reduce((a, b) => a + b.subscribers, 0)}</p>
        </div>
      </div>

      {/* Sleek Status Page Cards with Mini 90-Day Uptime Preview */}
      <div className="grid gap-5 lg:grid-cols-2">
        {pages.map((p) => (
          <div
            key={p.id}
            className="surface-card overflow-hidden flex flex-col justify-between transition-all hover:border-blue-500/40"
          >
            <div className="p-5 space-y-4">
              {/* Top Row */}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">{p.title}</h2>
                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                      {p.visibility === "Private" ? (
                        <Lock className="h-2.5 w-2.5 text-amber-500" />
                      ) : (
                        <Globe className="h-2.5 w-2.5 text-emerald-500" />
                      )}
                      {p.visibility}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-cyan-500">{p.customDomain}</p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 text-[11px] font-semibold text-emerald-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> {p.status}
                </span>
              </div>

              {/* Mini 90-Day Live Uptime Preview Bar */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-[#081020] p-3.5 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">90-Day Service Health Preview</span>
                  <span className="font-mono font-bold text-emerald-500">{p.uptime90d}</span>
                </div>
                <div className="flex gap-[3px] h-5">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div
                      key={i}
                      className={`flex-1 rounded-[2px] ${
                        i === 24 && p.id === "sp-2"
                          ? "bg-amber-400/90"
                          : "bg-emerald-500/80 hover:bg-emerald-400 transition-colors"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Meta Pills */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-blue-500" /> {p.components} Monitored Services
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Bell className="h-3.5 w-3.5 text-cyan-500" /> {p.subscribers} Subscribers
                </span>
              </div>

              {p.maintenanceNotice && (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3.5 py-2.5 text-[11px] text-amber-600 dark:text-amber-300 flex items-center gap-2">
                  <Wrench className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                  <span className="truncate">{p.maintenanceNotice}</span>
                </div>
              )}
            </div>

            {/* Footer Action Bar */}
            <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#081020]/70 px-5 py-3 text-xs">
              <button
                onClick={() => copyUrl(p.id, p.customDomain)}
                className="inline-flex items-center gap-1.5 font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                {copiedId === p.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied URL
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy Domain
                  </>
                )}
              </button>
              <Link
                href="/status"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600/10 border border-blue-500/25 px-3 py-1.5 font-semibold text-blue-500 hover:bg-blue-600 hover:text-white transition-colors"
              >
                Preview Live <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <form onSubmit={createPage} className="w-full max-w-md surface-card p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold">Create Status Page</h2>
                <p className="text-xs text-slate-500">Launch a branded public or private reliability page.</p>
              </div>
              <button type="button" onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Page Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Apex Commerce Status"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 outline-none focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Custom Domain (Optional)</label>
                <input
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="status.yourdomain.com"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 font-mono outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Visibility</label>
                <div className="grid grid-cols-2 gap-2">
                  {(["Public", "Private"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setVisibility(v)}
                      className={`rounded-xl border py-2 font-semibold ${
                        visibility === v
                          ? "border-blue-500 bg-blue-500/10 text-blue-500"
                          : "border-slate-200 dark:border-slate-800 text-slate-500"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Publish Status Page
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
