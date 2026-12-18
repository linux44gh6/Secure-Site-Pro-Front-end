"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, ExternalLink, Globe, Lock, Plus, Radio, Wrench } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badges";

interface StatusPageItem {
  id: string;
  title: string;
  slug: string;
  customDomain: string;
  visibility: "Public" | "Private";
  subscribers: number;
  maintenanceNotice: string;
  status: string;
}

const INITIAL_PAGES: StatusPageItem[] = [
  {
    id: "sp-1",
    title: "ABC Digital Services",
    slug: "abc-digital",
    customDomain: "status.abcdigital.agency",
    visibility: "Public",
    subscribers: 342,
    maintenanceNotice: "Scheduled DB index optimization — Dec 20, 02:00 UTC (Zero downtime)",
    status: "Operational",
  },
  {
    id: "sp-2",
    title: "FinPulse Enterprise SLA",
    slug: "finpulse-internal",
    customDomain: "status.finpulse.com",
    visibility: "Private",
    subscribers: 48,
    maintenanceNotice: "None scheduled",
    status: "Operational",
  },
];

export default function StatusPagesManager() {
  const [pages, setPages] = useState<StatusPageItem[]>(INITIAL_PAGES);
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState("");
  const [visibility, setVisibility] = useState<"Public" | "Private">("Public");

  const createPage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setPages([
      {
        id: `sp-${Date.now()}`,
        title: title.trim(),
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        customDomain: domain.trim() || `status.${title.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com`,
        visibility,
        subscribers: 0,
        maintenanceNotice: "None scheduled",
        status: "Operational",
      },
      ...pages,
    ]);
    setTitle("");
    setDomain("");
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Radio className="h-5 w-5 text-emerald-500" /> Status Pages Manager
          </h1>
          <p className="text-xs text-slate-500">
            Create public or private branded status pages with custom domains, maintenance announcements, and subscriber alerts.
          </p>
        </div>
        <Link
          href="/status"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
        >
          View Live Public Page <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Create Status Page */}
      <form onSubmit={createPage} className="surface-card p-5 flex flex-wrap items-center gap-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Status Page Title (e.g. Apex Commerce Status)"
          className="flex-1 min-w-[200px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs outline-none focus:border-blue-500"
          required
        />
        <input
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          placeholder="Custom domain (status.domain.com)"
          className="w-56 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 font-mono text-xs outline-none focus:border-blue-500"
        />
        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value as "Public" | "Private")}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#081020] px-3 py-2 text-xs outline-none"
        >
          <option value="Public">Public Page</option>
          <option value="Private">Private (Auth Required)</option>
        </select>
        <button className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500">
          <Plus className="h-3.5 w-3.5" /> Create Status Page
        </button>
      </form>

      {/* Pages Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {pages.map((p) => (
          <div key={p.id} className="surface-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold">{p.title}</h3>
                <p className="font-mono text-xs text-cyan-500 flex items-center gap-1.5 mt-0.5">
                  <Globe className="h-3.5 w-3.5" /> https://{p.customDomain}
                </p>
              </div>
              <StatusBadge status={p.status} />
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 px-2.5 py-1 font-medium">
                {p.visibility === "Private" ? <Lock className="h-3 w-3 text-amber-500" /> : <Globe className="h-3 w-3 text-emerald-500" />}
                {p.visibility}
              </span>
              <span className="inline-flex items-center gap-1">
                <Bell className="h-3.5 w-3.5 text-blue-500" /> {p.subscribers} Subscribers
              </span>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3 text-xs text-slate-500 flex items-start gap-2">
              <Wrench className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-700 dark:text-slate-300">Maintenance:</strong> {p.maintenanceNotice}
              </span>
            </div>

            <div className="flex justify-end">
              <Link href="/status" className="text-xs font-semibold text-blue-500 hover:underline">
                Open Live Preview →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
