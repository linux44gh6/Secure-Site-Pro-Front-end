"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Globe, Loader2, Lock, Plus, RefreshCw } from "lucide-react";
import { backendApi, type LiveWebsite } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";
import { StatusBadge } from "@/components/ui/Badges";

export default function SslDnsPage() {
  const { workspace } = useApp();
  const [sites, setSites] = useState<LiveWebsite[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const loadSites = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getWebsites(workspace.id);
    if (!res.ok) {
      setError(res.error);
      setSites([]);
    } else {
      const list = res.data.websites || [];
      setSites(list);
      setSelectedId((prev) => (prev && list.some((s) => s.id === prev) ? prev : list[0]?.id || ""));
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadSites();
  }, [loadSites]);

  const selectedSite = sites.find((s) => s.id === selectedId) || sites[0] || null;

  const handleRefreshDns = async () => {
    if (!selectedSite) return;
    setChecking(true);
    const res = await backendApi.checkWebsite(selectedSite.id, workspace.id);
    setChecking(false);
    if (res.ok) {
      setSites((prev) => prev.map((s) => (s.id === selectedSite.id ? res.data.website : s)));
    }
  };

  const dnsRows = selectedSite
    ? [
        ...(selectedSite.dns?.a || []).map((val) => ({ type: "A", host: "@", value: val })),
        ...(selectedSite.dns?.aaaa || []).map((val) => ({ type: "AAAA", host: "@", value: val })),
        ...(selectedSite.dns?.cname || []).map((val) => ({ type: "CNAME", host: "alias", value: val })),
        ...(selectedSite.dns?.ns || []).map((val) => ({ type: "NS", host: "@", value: val })),
        ...(selectedSite.dns?.mx || []).map((val) => ({ type: "MX", host: "@", value: val })),
        ...(selectedSite.dns?.txt || []).slice(0, 6).map((val) => ({ type: "TXT", host: "@", value: val })),
      ]
    : [];

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">SSL Certificate & Live DNS</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              Live 1.1.1.1 / 8.8.8.8
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real TLS handshake grades, CA chain validation, expiry countdown, and live A/AAAA/CNAME/MX/NS/TXT DNS records.
          </p>
        </div>
        {sites.length > 0 && (
          <div className="flex items-center gap-2">
            <select
              value={selectedSite?.id || ""}
              onChange={(e) => setSelectedId(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3 py-2 text-xs font-mono outline-none"
            >
              {sites.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.domain}
                </option>
              ))}
            </select>
            <button
              onClick={handleRefreshDns}
              disabled={checking}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} />
              {checking ? "Probing..." : "Re-Check Live"}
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
          <p>Loading live SSL & DNS telemetry...</p>
        </div>
      ) : sites.length === 0 ? (
        <div className="surface-card py-16 text-center space-y-3">
          <Lock className="h-7 w-7 text-slate-500 mx-auto" />
          <p className="text-xs text-slate-400">No monitored websites yet. Add a domain to inspect its live SSL & DNS records.</p>
          <Link
            href="/dashboard/websites"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Plus className="h-3.5 w-3.5" /> Add Website
          </Link>
        </div>
      ) : (
        <>
          {/* SSL Health Table */}
          <div className="surface-card overflow-x-auto">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <Lock className="h-4 w-4 text-emerald-500" /> Live SSL / TLS Certificates
              </h2>
              <span className="text-xs text-slate-400">{sites.length} domain(s)</span>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">Domain</th>
                  <th className="px-4 py-3">SSL Status</th>
                  <th className="px-4 py-3">Issuer</th>
                  <th className="px-4 py-3">Chain Trusted</th>
                  <th className="px-4 py-3">Days Remaining</th>
                  <th className="px-4 py-3">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {sites.map((w) => (
                  <tr
                    key={w.id}
                    onClick={() => setSelectedId(w.id)}
                    className={`cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/30 ${
                      selectedSite?.id === w.id ? "bg-blue-500/5" : ""
                    }`}
                  >
                    <td className="px-4 py-3.5 font-mono font-semibold">{w.domain}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={w.sslStatus} />
                    </td>
                    <td className="px-4 py-3.5">{w.sslIssuer}</td>
                    <td className="px-4 py-3.5">
                      <span className={w.sslAuthorized ? "text-emerald-500 font-semibold" : "text-red-400 font-semibold"}>
                        {w.sslAuthorized ? "Valid Chain" : "Untrusted"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono">{w.sslExpiryDays > 0 ? `${w.sslExpiryDays} days` : "Expired"}</td>
                    <td className="px-4 py-3.5 font-mono font-bold text-cyan-400">{w.sslGrade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Live DNS Record Viewer */}
          {selectedSite && (
            <div className="surface-card overflow-x-auto">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <Globe className="h-4 w-4 text-cyan-500" /> Live DNS Records —{" "}
                  <span className="font-mono text-blue-500">{selectedSite.domain}</span>
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <CheckCircle2 className={`h-3.5 w-3.5 ${selectedSite.emailSecurity?.hasSpf ? "text-emerald-500" : "text-amber-500"}`} />
                  SPF: {selectedSite.emailSecurity?.hasSpf ? "OK" : "Missing"} · DMARC:{" "}
                  {selectedSite.emailSecurity?.hasDmarc ? "OK" : "Missing"}
                </span>
              </div>
              {dnsRows.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No DNS records cached yet. Click Re-Check Live to query 1.1.1.1 / 8.8.8.8.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Host</th>
                      <th className="px-4 py-3">Live Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {dnsRows.map((r, idx) => (
                      <tr key={`${r.type}-${idx}`}>
                        <td className="px-4 py-3">
                          <span className="rounded bg-blue-500/15 px-2 py-0.5 font-mono font-bold text-blue-500">
                            {r.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono">{r.host}</td>
                        <td className="px-4 py-3 font-mono text-slate-500 dark:text-slate-300 break-all">{r.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
