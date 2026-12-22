"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  X,
} from "lucide-react";
import { backendApi, type LiveWebsite } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";
import { StatusBadge } from "@/components/ui/Badges";

function formatRelativeTime(iso?: string): string {
  if (!iso) return "—";
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return iso;
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 10) return "Just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr}h ago`;
}

export default function WebsitesPage() {
  const { workspace } = useApp();
  const [sites, setSites] = useState<LiveWebsite[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Add Website Modal state
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDomain, setNewDomain] = useState("");
  const [newCategory, setNewCategory] = useState("SaaS");
  const [newEnv, setNewEnv] = useState("PRODUCTION");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Per-row action states
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<{
    type: "success" | "error";
    text: string;
    dnsHost?: string;
    dnsValue?: string;
  } | null>(null);

  const loadSites = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    const res = await backendApi.getWebsites(workspace.id);
    if (!res.ok) {
      setSites([]);
      setLoadError(res.error);
    } else {
      setSites(res.data.websites || []);
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadSites();
  }, [loadSites]);

  const filtered = sites.filter((s) => {
    const q = query.toLowerCase();
    const matchQ =
      s.name.toLowerCase().includes(q) ||
      s.domain.toLowerCase().includes(q) ||
      (s.category || "").toLowerCase().includes(q);
    const matchStatus = statusFilter === "All" || s.status === statusFilter;
    return matchQ && matchStatus;
  });

  const handleAddSite = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newDomain.trim();
    if (!cleaned) return;

    const normalizedUrl = cleaned.replace(/^(https?:\/\/)+/i, "");
    const targetUrl = `https://${normalizedUrl}`;

    setAdding(true);
    setAddError(null);
    const res = await backendApi.addWebsite(
      {
        name: newName.trim() || normalizedUrl.split("/")[0],
        url: targetUrl,
        category: newCategory,
        environment: newEnv,
      },
      workspace.id
    );
    setAdding(false);

    if (!res.ok) {
      setAddError(res.error);
      return;
    }

    setSites((prev) => [res.data.website, ...prev]);
    setActionNotice({
      type: "success",
      text: `Live probe complete for ${res.data.website.domain} (HTTP ${res.data.website.statusCode}, ${res.data.website.responseTimeMs}ms, Security ${res.data.website.securityScore}/100).`,
      dnsHost: res.data.level2Verification?.dnsTxt?.host,
      dnsValue: res.data.level2Verification?.dnsTxt?.value,
    });
    setNewName("");
    setNewDomain("");
    setShowAdd(false);
  };

  const handleRecheck = async (site: LiveWebsite) => {
    setCheckingId(site.id);
    setActionNotice(null);
    const res = await backendApi.checkWebsite(site.id, workspace.id);
    setCheckingId(null);
    if (!res.ok) {
      setActionNotice({ type: "error", text: `Live check failed for ${site.domain}: ${res.error}` });
      return;
    }
    setSites((prev) => prev.map((s) => (s.id === site.id ? res.data.website : s)));
    setActionNotice({
      type: "success",
      text: `Re-checked ${res.data.website.domain}: HTTP ${res.data.website.statusCode} · ${res.data.website.responseTimeMs}ms · Score ${res.data.website.securityScore}/100`,
    });
  };

  const handleRemove = async (site: LiveWebsite) => {
    setDeletingId(site.id);
    const res = await backendApi.removeWebsite(site.id, workspace.id);
    setDeletingId(null);
    if (!res.ok) {
      setActionNotice({ type: "error", text: res.error });
      return;
    }
    setSites((prev) => prev.filter((s) => s.id !== site.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Websites</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              Live Data · {sites.length}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Workspace: <span className="font-semibold text-slate-300">{workspace.name}</span> — Real-time HTTP, TLS, DNS & security header monitoring.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadSites}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs font-semibold hover:border-blue-500/50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            onClick={() => {
              setAddError(null);
              setShowAdd(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" /> Add Website
          </button>
        </div>
      </div>

      {/* Live Action Notice */}
      {actionNotice && (
        <div
          className={`rounded-xl border p-4 text-xs space-y-2 ${
            actionNotice.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
              : "border-red-500/30 bg-red-500/10 text-red-400"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 font-medium">
              {actionNotice.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{actionNotice.text}</span>
            </div>
            <button onClick={() => setActionNotice(null)} className="opacity-70 hover:opacity-100">
              <X className="h-4 w-4" />
            </button>
          </div>
          {actionNotice.dnsHost && actionNotice.dnsValue && (
            <div className="rounded-lg bg-slate-950/70 p-2.5 font-mono text-[11px] text-cyan-400 flex items-center justify-between gap-2">
              <span className="truncate">
                Verify DNS TXT: <strong>{actionNotice.dnsHost}</strong> = <strong>{actionNotice.dnsValue}</strong>
              </span>
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(actionNotice.dnsValue || "")}
                className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[10px] text-slate-200 hover:bg-slate-700 shrink-0"
              >
                <Copy className="h-3 w-3" /> Copy Token
              </button>
            </div>
          )}
        </div>
      )}

      {/* Backend Error Banner */}
      {loadError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-red-400">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            onClick={loadSites}
            className="rounded-lg bg-red-500/20 px-3 py-1.5 font-semibold text-red-300 hover:bg-red-500/30"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by website name, domain, or category..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] pl-9 pr-4 py-2 text-xs outline-none focus:border-blue-500"
          />
        </div>
        <div className="flex gap-1.5">
          {["All", "Online", "Degraded", "Offline"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                statusFilter === st
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table / Loading / Empty State */}
      <div className="surface-card overflow-x-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-xs text-slate-400 gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            <p>Loading live websites from backend...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center space-y-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-500">
              <Globe className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {sites.length === 0 ? "No websites monitored yet" : "No websites match your filter"}
              </h3>
              <p className="mt-1 max-w-md text-xs text-slate-500">
                {sites.length === 0
                  ? "Add a real domain to run an instant live HTTP, TLS certificate, DNS & security header probe."
                  : "Try clearing your search query or switching the status filter."}
              </p>
            </div>
            {sites.length === 0 && !loadError && (
              <button
                onClick={() => {
                  setAddError(null);
                  setShowAdd(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <Plus className="h-4 w-4" /> Add Your First Website
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Website & Domain</th>
                <th className="px-4 py-3.5">Category / Env</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Response</th>
                <th className="px-4 py-3.5">Security</th>
                <th className="px-4 py-3.5">SSL / TLS</th>
                <th className="px-4 py-3.5">WAF / Edge</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((site) => (
                <tr key={site.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/dashboard/websites/${site.id}`}
                      className="font-semibold text-slate-900 dark:text-white hover:text-blue-500"
                    >
                      {site.name}
                    </Link>
                    <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                      {site.domain}
                      {site.verified ? (
                        <span title="Ownership verified">
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                        </span>
                      ) : (
                        <span className="rounded bg-amber-500/10 px-1.5 py-0.2 text-[10px] text-amber-400">
                          Unverified
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium">{site.category}</p>
                    <p className="text-[11px] text-slate-400">{site.environment}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={site.status} />
                    <p className="mt-1 font-mono text-[10px] text-slate-400">
                      HTTP {site.statusCode || "ERR"} · {formatRelativeTime(site.lastChecked)}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-mono font-semibold">
                    {site.responseTimeMs > 0 ? `${site.responseTimeMs} ms` : "—"}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`font-mono font-bold ${
                        site.securityScore >= 85
                          ? "text-emerald-500"
                          : site.securityScore >= 65
                          ? "text-amber-500"
                          : "text-red-500"
                      }`}
                    >
                      {site.securityScore}/100
                    </span>
                    <p className="text-[10px] text-slate-400">{site.openFindings} issues</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <StatusBadge status={site.sslStatus} />
                      {site.sslGrade && (
                        <span className="font-mono text-[11px] font-bold text-cyan-400">{site.sslGrade}</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {site.sslExpiryDays > 0 ? `${site.sslExpiryDays}d left` : "Invalid / Expired"}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-[11px] font-medium text-slate-300">
                      {site.waf?.detected ? site.waf.provider : "None detected"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                    <button
                      onClick={() => handleRecheck(site)}
                      disabled={checkingId === site.id}
                      title="Run live probe now"
                      className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-400 hover:border-blue-500/50 hover:text-blue-500 disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${checkingId === site.id ? "animate-spin" : ""}`} />
                    </button>
                    <Link
                      href={`/dashboard/websites/${site.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 font-medium hover:border-blue-500/50 hover:text-blue-500"
                    >
                      Inspect <ExternalLink className="h-3 w-3" />
                    </Link>
                    <button
                      onClick={() => handleRemove(site)}
                      disabled={deletingId === site.id}
                      title="Remove website"
                      className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-400 hover:border-red-500/50 hover:text-red-500 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Website Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg surface-card p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold">Add Live Website</h2>
                <p className="text-xs text-slate-500">
                  We will run a real HTTP, TLS, DNS & security header probe immediately.
                </p>
              </div>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {addError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 flex items-start gap-2 text-xs text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{addError}</span>
              </div>
            )}

            <form onSubmit={handleAddSite} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Website Name</label>
                  <input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="My Production Site"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-xs outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Website URL / Domain</label>
                  <input
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    placeholder="https://cloudflare.com"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-xs font-mono outline-none focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3 py-2 text-xs outline-none focus:border-blue-500"
                  >
                    {["SaaS", "E-Commerce", "Agency", "Enterprise", "Healthcare", "Marketing", "Portfolio"].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Environment</label>
                  <select
                    value={newEnv}
                    onChange={(e) => setNewEnv(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3 py-2 text-xs outline-none focus:border-blue-500"
                  >
                    <option value="PRODUCTION">PRODUCTION</option>
                    <option value="STAGING">STAGING</option>
                    <option value="DEVELOPMENT">DEVELOPMENT</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-[11px] text-emerald-500">
                <Shield className="h-4 w-4 shrink-0" />
                SSRF protection active: private IPs, localhost & unresolvable domains are automatically blocked.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  disabled={adding}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
                >
                  {adding ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Probing Live URL...
                    </>
                  ) : (
                    "Probe & Add Website"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
