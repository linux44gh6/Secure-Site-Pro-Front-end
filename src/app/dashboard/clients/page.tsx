"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ExternalLink, Globe, Loader2, Plus, Shield, Trash2, UserCheck, Users, X } from "lucide-react";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";
import { StatusBadge } from "@/components/ui/Badges";

interface LiveClient {
  id: string;
  name: string;
  company: string;
  email: string;
  country: string;
  websitesCount: number;
  avgSecurityScore: number;
  onlineCount: number;
  status: string;
  portalEnabled: boolean;
}

export default function ClientsPage() {
  const { workspace } = useApp();
  const [clients, setClients] = useState<LiveClient[]>([]);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [saving, setSaving] = useState(false);

  const loadClients = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getClients(workspace.id);
    if (!res.ok) {
      setError(res.error);
      setClients([]);
    } else {
      setClients(res.data.clients || []);
      setSource(res.data.source || "");
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const addClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !name.trim() || !email.trim()) return;
    setSaving(true);
    setError(null);
    const res = await backendApi.registerClient(
      { name: name.trim(), company: company.trim(), email: email.trim(), country: country.trim() || undefined },
      workspace.id
    );
    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setClients((prev) => [res.data.client, ...prev]);
    setName("");
    setCompany("");
    setEmail("");
    setCountry("");
    setShowAdd(false);
  };

  const removeClient = async (id: string) => {
    const res = await backendApi.deleteClient(id, workspace.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setClients((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Agency Clients</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Register real clients in PostgreSQL and manage their restricted Client Portals.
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

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="surface-card py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
          <p>Loading agency clients from PostgreSQL...</p>
        </div>
      ) : clients.length === 0 ? (
        <div className="surface-card py-16 text-center space-y-3 text-xs text-slate-400">
          <Users className="h-7 w-7 text-slate-500 mx-auto" />
          <p className="font-semibold text-slate-300">No clients registered yet</p>
          <p>Click Register Client to store your first client in PostgreSQL.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {clients.map((cl) => (
            <div key={cl.id} className="surface-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 font-bold text-sm">
                    {cl.company.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold truncate">{cl.company}</h3>
                    <p className="text-xs text-slate-500 truncate">{cl.name} · {cl.country}</p>
                  </div>
                </div>
                <StatusBadge status={cl.status} />
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3 text-center">
                <div>
                  <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                    <Globe className="h-3 w-3" /> Sites
                  </p>
                  <p className="text-sm font-bold">{cl.websitesCount}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                    <Shield className="h-3 w-3" /> Security
                  </p>
                  <p className="text-sm font-bold text-blue-500">{cl.avgSecurityScore}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Online</p>
                  <p className="text-sm font-bold text-emerald-500">{cl.onlineCount}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-400 font-mono truncate">{cl.email}</span>
                <button
                  onClick={() => removeClient(cl.id)}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-400 hover:border-red-500/50 hover:text-red-500"
                  title="Remove client"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Client
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
