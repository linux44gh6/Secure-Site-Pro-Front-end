"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ExternalLink, Globe, Plus, Shield, UserCheck, X } from "lucide-react";
import { CLIENTS, type Client } from "@/lib/mock-data";
import { StatusBadge } from "@/components/ui/Badges";

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>(CLIENTS);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("United States");

  const addClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) return;
    setClients([
      {
        id: `cl-${Date.now()}`,
        name: name.trim() || "Client Admin",
        company: company.trim(),
        email: email.trim() || "client@company.com",
        country,
        websitesCount: 0,
        avgSecurityScore: 100,
        avgUptime: 100,
        status: "Onboarding",
        portalEnabled: true,
        assignedLead: "Milon Hossain",
      },
      ...clients,
    ]);
    setName("");
    setCompany("");
    setEmail("");
    setShowAdd(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Agency Clients</h1>
          <p className="text-xs text-slate-500">
            Register clients, assign websites, manage client notes & billing, and provision restricted Client Portals.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" /> Register Client
          </button>
          <Link
            href="/portal"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs font-semibold hover:border-blue-500/40"
          >
            <UserCheck className="h-4 w-4 text-emerald-500" /> Preview Portal <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {clients.map((cl) => (
          <div key={cl.id} className="surface-card p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 font-bold text-sm">
                  {cl.company.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-sm font-bold">{cl.company}</h3>
                  <p className="text-xs text-slate-500">{cl.name} · {cl.country}</p>
                </div>
              </div>
              <StatusBadge status={cl.status} />
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3 text-center">
              <div>
                <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1"><Globe className="h-3 w-3" /> Sites</p>
                <p className="text-sm font-bold">{cl.websitesCount}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1"><Shield className="h-3 w-3" /> Security</p>
                <p className="text-sm font-bold text-blue-500">{cl.avgSecurityScore}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Uptime</p>
                <p className="text-sm font-bold text-emerald-500">{cl.avgUptime}%</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-400">Lead: {cl.assignedLead}</span>
              <Link href="/portal" className="font-semibold text-blue-500 hover:underline">
                {cl.portalEnabled ? "Open Portal →" : "Enable Portal"}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <form onSubmit={addClient} className="w-full max-w-md surface-card p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Register Agency Client</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company Name (e.g. Acme Corp)"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs outline-none focus:border-blue-500"
              required
            />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Primary Contact Name"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs outline-none focus:border-blue-500"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@acme.com"
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-xs"
                required
              />
              <input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Country"
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white">
                Save & Invite to Portal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
