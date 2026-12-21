"use client";

import React, { useState } from "react";
import { BookOpen, CheckCircle2, Lock, Plug, Search, ShieldCheck, X } from "lucide-react";
import { INTEGRATIONS, type IntegrationItem } from "@/lib/mock-data";
import { StatusBadge } from "@/components/ui/Badges";
import { apiRequest } from "@/lib/api";

export default function IntegrationsPage() {
  const [items, setItems] = useState<IntegrationItem[]>(INTEGRATIONS);
  const [q, setQ] = useState("");
  const [showCfModal, setShowCfModal] = useState(false);
  const [cfToken, setCfToken] = useState("");
  const [cfZoneId, setCfZoneId] = useState("");
  const [cfLoading, setCfLoading] = useState(false);
  const [cfError, setCfError] = useState<string | null>(null);
  const [cfSuccess, setCfSuccess] = useState<string | null>(null);

  const toggleConnect = (id: string) => {
    if (id === "int-cf") {
      setCfError(null);
      setCfSuccess(null);
      setShowCfModal(true);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, connected: !item.connected, lastSync: !item.connected ? "Just now" : undefined } : item
      )
    );
  };

  const handleCloudflareConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setCfLoading(true);
    setCfError(null);
    setCfSuccess(null);

    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
    try {
      const res = await fetch(`${apiBase}/platform/integrations/cloudflare/connect`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-organization-id": "ws-agency" },
        body: JSON.stringify({ apiToken: cfToken, zoneId: cfZoneId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCfError(data?.message || "Verification failed. Please check your Cloudflare API Token & Zone ID.");
      } else {
        setCfSuccess(`Connected live to Cloudflare Zone "${data.zoneName}" (${data.zoneStatus}) — Token AES-256 encrypted!`);
        setItems((prev) =>
          prev.map((i) => (i.id === "int-cf" ? { ...i, connected: true, lastSync: `Live (${data.zoneName})` } : i))
        );
      }
    } catch {
      // Offline preview fallback if backend isn't running
      await apiRequest("/platform/integrations/int-cf/toggle", { method: "POST" });
      setCfSuccess("Cloudflare credentials saved in demo mode. Start NestJS backend on :4000 for live Cloudflare v4 API verification.");
      setItems((prev) => prev.map((i) => (i.id === "int-cf" ? { ...i, connected: true, lastSync: "Just now" } : i)));
    } finally {
      setCfLoading(false);
    }
  };

  const filtered = items.filter(
    (i) => i.name.toLowerCase().includes(q.toLowerCase()) || i.category.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Integrations Marketplace</h1>
          <p className="text-xs text-slate-500">
            Connect Cloudflare (with live API verification), WordPress, Slack, GitHub, Stripe, AWS, Search Console, and Webhooks.
          </p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search integrations..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] pl-9 pr-3 py-2 text-xs outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div key={item.id} className="surface-card p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                    <Plug className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">{item.name}</h3>
                    <p className="text-[11px] text-slate-400">{item.category}</p>
                  </div>
                </div>
                {item.connected && <StatusBadge status="Connected" />}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{item.description}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className="text-[11px] text-slate-400">{item.lastSync ? `Synced: ${item.lastSync}` : "Not connected"}</span>
              <button
                onClick={() => toggleConnect(item.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  item.id === "int-cf"
                    ? "bg-blue-600 text-white hover:bg-blue-500"
                    : item.connected
                    ? "border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-red-500"
                    : "bg-blue-600 text-white hover:bg-blue-500"
                }`}
              >
                {item.id === "int-cf" ? "Configure / Live Connect" : item.connected ? "Disconnect" : "Connect"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Cloudflare Live Connect & Step-by-Step Guideline Modal */}
      {showCfModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl surface-card p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto animate-fade-up">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-blue-500" /> Connect Cloudflare WAF, DNS & SSL
                </h2>
                <p className="text-xs text-slate-500">Zero website code changes needed — syncs directly via Cloudflare API v4.</p>
              </div>
              <button onClick={() => setShowCfModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Step-by-Step Client Guideline Box */}
            <div className="rounded-xl border border-blue-500/25 bg-blue-500/5 p-4 space-y-2.5 text-xs">
              <p className="font-bold text-blue-500 flex items-center gap-1.5">
                <BookOpen className="h-4 w-4" /> Step-by-Step Setup Guide (1 Minute)
              </p>
              <ol className="space-y-1.5 list-decimal list-inside text-slate-600 dark:text-slate-300 leading-relaxed">
                <li>
                  Open <span className="font-mono text-cyan-500">dash.cloudflare.com</span> → click your profile icon →{" "}
                  <strong>My Profile → API Tokens → Create Token</strong>.
                </li>
                <li>
                  Choose <strong>Create Custom Token</strong> and add these 4 permissions:
                  <span className="block mt-1 font-mono text-[11px] text-cyan-500">
                    Zone → DNS: Read · SSL &amp; Certificates: Read · Firewall Services: Edit · Analytics: Read
                  </span>
                </li>
                <li>
                  Go to your domain&apos;s <strong>Overview</strong> page in Cloudflare and copy the <strong>Zone ID</strong> from the right-hand sidebar.
                </li>
                <li>Paste both values below and click <strong>Verify &amp; Connect Live</strong>.</li>
              </ol>
            </div>

            <form onSubmit={handleCloudflareConnect} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Cloudflare Scoped API Token</label>
                <input
                  type="password"
                  required
                  value={cfToken}
                  onChange={(e) => setCfToken(e.target.value)}
                  placeholder="Paste your Cloudflare API Token..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 font-mono outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Cloudflare Zone ID</label>
                <input
                  required
                  value={cfZoneId}
                  onChange={(e) => setCfZoneId(e.target.value)}
                  placeholder="e.g. 023e105f4ecef8ad9ca31a8372d0c353"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 font-mono outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <Lock className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                Your API Token is verified directly against Cloudflare and stored with AES-256-GCM encryption.
              </div>

              {cfError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-500">{cfError}</div>
              )}
              {cfSuccess && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-500 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" /> {cfSuccess}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowCfModal(false)}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 font-semibold"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={cfLoading}
                  className="rounded-xl bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
                >
                  {cfLoading ? "Verifying with Cloudflare..." : "Verify & Connect Live"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
