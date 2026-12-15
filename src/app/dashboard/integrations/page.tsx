"use client";

import React, { useState } from "react";
import { Plug, Search } from "lucide-react";
import { INTEGRATIONS, type IntegrationItem } from "@/lib/mock-data";
import { StatusBadge } from "@/components/ui/Badges";

export default function IntegrationsPage() {
  const [items, setItems] = useState<IntegrationItem[]>(INTEGRATIONS);
  const [q, setQ] = useState("");

  const toggleConnect = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, connected: !item.connected, lastSync: !item.connected ? "Just now" : undefined } : item
      )
    );
  };

  const filtered = items.filter(
    (i) => i.name.toLowerCase().includes(q.toLowerCase()) || i.category.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Integrations Marketplace</h1>
          <p className="text-xs text-slate-500">Connect Cloudflare, WordPress, Slack, GitHub, Stripe, AWS, Google Search Console, and Webhooks.</p>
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
                  item.connected
                    ? "border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-red-500"
                    : "bg-blue-600 text-white hover:bg-blue-500"
                }`}
              >
                {item.connected ? "Disconnect" : "Connect"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
