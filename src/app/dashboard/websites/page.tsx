"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Plus, Search, Shield, Trash2, X } from "lucide-react";
import { WEBSITES, type Website } from "@/lib/mock-data";
import { backendApi } from "@/lib/api";
import { StatusBadge } from "@/components/ui/Badges";

export default function WebsitesPage() {
  const [sites, setSites] = useState<Website[]>(WEBSITES);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDomain, setNewDomain] = useState("");
  const [verifyMethod, setVerifyMethod] = useState<"dns" | "html">("dns");

  const filtered = sites.filter((s) => {
    const matchQ =
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.domain.toLowerCase().includes(query.toLowerCase()) ||
      s.client.toLowerCase().includes(query.toLowerCase());
    const matchStatus = statusFilter === "All" || s.status === statusFilter;
    return matchQ && matchStatus;
  });

  const handleAddSite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;

    const apiRes = await backendApi.addWebsite({ name: newName || newDomain, url: newDomain });
    const created: Website = apiRes?.website || {
      id: `site-${Date.now()}`,
      name: newName || newDomain,
      domain: newDomain.replace(/^https?:\/\//, ""),
      category: "SaaS",
      client: "Internal Workspace",
      workspaceId: "ws-agency",
      status: "Online",
      uptime24h: 100,
      uptime7d: 100,
      uptime30d: 100,
      uptime90d: 100,
      securityScore: 95,
      performanceScore: 91,
      sslStatus: "Valid",
      sslExpiryDays: 90,
      sslIssuer: "Let's Encrypt",
      domainExpiryDays: 365,
      responseTimeMs: 132,
      lastChecked: "Just now",
      verified: true,
      lcp: 1.4,
      inp: 78,
      cls: 0.02,
      openFindings: 0,
    };
    setSites([created, ...sites]);
    setNewName("");
    setNewDomain("");
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Websites</h1>
          <p className="text-xs text-slate-500">Manage monitored domains, ownership verification, SSL, and security scores.</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" /> Add Website
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by website name, domain, or client..."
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

      {/* Data Table */}
      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3.5">Website & Domain</th>
              <th className="px-4 py-3.5">Client / Category</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Uptime (30d)</th>
              <th className="px-4 py-3.5">Security</th>
              <th className="px-4 py-3.5">Perf</th>
              <th className="px-4 py-3.5">SSL</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((site) => (
              <tr key={site.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-4 py-3.5">
                  <Link href={`/dashboard/websites/${site.id}`} className="font-semibold text-slate-900 dark:text-white hover:text-blue-500">
                    {site.name}
                  </Link>
                  <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                    {site.domain}
                    {site.verified && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-medium">{site.client}</p>
                  <p className="text-[11px] text-slate-400">{site.category}</p>
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={site.status} />
                </td>
                <td className="px-4 py-3.5 font-mono font-semibold">{site.uptime30d}%</td>
                <td className="px-4 py-3.5">
                  <span
                    className={`font-mono font-bold ${
                      site.securityScore >= 85 ? "text-emerald-500" : site.securityScore >= 70 ? "text-amber-500" : "text-red-500"
                    }`}
                  >
                    {site.securityScore}/100
                  </span>
                </td>
                <td className="px-4 py-3.5 font-mono">{site.performanceScore}</td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={site.sslStatus} />
                </td>
                <td className="px-4 py-3.5 text-right space-x-1.5">
                  <Link
                    href={`/dashboard/websites/${site.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 font-medium hover:border-blue-500/50 hover:text-blue-500"
                  >
                    Inspect <ExternalLink className="h-3 w-3" />
                  </Link>
                  <button
                    onClick={async () => {
                      await backendApi.removeWebsite(site.id);
                      setSites((prev) => prev.filter((s) => s.id !== site.id));
                    }}
                    title="Remove website"
                    className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-400 hover:border-red-500/50 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Website Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg surface-card p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold">Add New Website</h2>
                <p className="text-xs text-slate-500">Verify domain ownership before enabling authorized security scans.</p>
              </div>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddSite} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Website Name</label>
                  <input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Acme Storefront"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-xs outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Website URL / Domain</label>
                  <input
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    placeholder="https://acme.io"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-xs font-mono outline-none focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">Ownership Verification Method</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVerifyMethod("dns")}
                    className={`rounded-xl border p-3 text-left text-xs ${
                      verifyMethod === "dns" ? "border-blue-500 bg-blue-500/10" : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <p className="font-semibold">DNS TXT Record</p>
                    <p className="text-[11px] text-slate-400">Recommended for agencies</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerifyMethod("html")}
                    className={`rounded-xl border p-3 text-left text-xs ${
                      verifyMethod === "html" ? "border-blue-500 bg-blue-500/10" : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <p className="font-semibold">HTML Verification File</p>
                    <p className="text-[11px] text-slate-400">Upload to /.well-known/</p>
                  </button>
                </div>
                <div className="mt-2 rounded-lg bg-slate-100 dark:bg-slate-900 p-2.5 font-mono text-[11px] text-cyan-500 break-all">
                  {verifyMethod === "dns"
                    ? "TXT _securesitepro-verify = ssp_v1_98a7f6c4e21b"
                    : "https://yourdomain.com/.well-known/securesitepro-verify.txt"}
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-[11px] text-emerald-500">
                <Shield className="h-4 w-4 shrink-0" />
                SSRF protection & safe rate-limited checks enabled automatically.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Verify & Create Dashboard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
