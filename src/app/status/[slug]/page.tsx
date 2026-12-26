"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AlertCircle, AlertTriangle, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { apiRequestStrict } from "@/lib/api";

interface PublicStatusData {
  title: string;
  slug: string;
  overallStatus: string;
  allOperational: boolean;
  branding: { brandName: string; primaryColor: string; hideBranding: boolean } | null;
  services: {
    id: string;
    name: string;
    domain: string;
    status: string;
    uptimePct: number;
    responseTimeMs: number;
    bars: boolean[];
  }[];
  incidents: {
    id: string;
    title: string;
    website: string;
    severity: string;
    stage: string;
    summary: string;
    startedAt: string;
    resolvedAt: string | null;
  }[];
  checkedAt: string;
}

export default function DynamicPublicStatusPage() {
  const params = useParams();
  const slug = String(params.slug || "");
  const [data, setData] = useState<PublicStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await apiRequestStrict<PublicStatusData>(`/agency/public/status/${encodeURIComponent(slug)}`);
    if (!res.ok) {
      setError(res.error);
      setData(null);
    } else {
      setData(res.data);
    }
    setLoading(false);
  }, [slug]);

  useEffect(() => {
    if (slug) load();
  }, [slug, load]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#060b18] flex items-center justify-center text-xs text-slate-400 gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-blue-500" /> Loading live status page...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#060b18] flex items-center justify-center p-6">
        <div className="surface-card max-w-md w-full p-8 text-center space-y-3">
          <AlertCircle className="h-8 w-8 text-red-500 mx-auto" />
          <h1 className="text-base font-bold">Status Page Unavailable</h1>
          <p className="text-xs text-slate-400">{error || "This status page is private or does not exist."}</p>
        </div>
      </div>
    );
  }

  const brandName = data.branding?.brandName || data.title;
  const accent = data.branding?.primaryColor || "#2563eb";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#060b18] py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <BrandLogo name={brandName} subtitle="System Status" accentColor={accent} />
          <button
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-blue-500/40"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        {/* Overall Status Banner */}
        <div
          className={`rounded-2xl border p-6 flex items-center gap-4 ${
            data.allOperational
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
              : "border-amber-500/30 bg-amber-500/10 text-amber-500"
          }`}
        >
          {data.allOperational ? (
            <CheckCircle2 className="h-8 w-8 shrink-0" />
          ) : (
            <AlertTriangle className="h-8 w-8 shrink-0" />
          )}
          <div>
            <h1 className="text-xl font-bold">{data.overallStatus}</h1>
            <p className="text-xs opacity-80">Last updated {new Date(data.checkedAt).toLocaleString()}</p>
          </div>
        </div>

        {/* Services List */}
        <div className="surface-card divide-y divide-slate-200 dark:divide-slate-800">
          {data.services.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No monitored services published yet.</div>
          ) : (
            data.services.map((svc) => (
              <div key={svc.id} className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold">{svc.name}</p>
                    <p className="font-mono text-[11px] text-slate-400">{svc.domain}</p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-xs font-bold ${
                        svc.status === "Online" ? "text-emerald-500" : svc.status === "Degraded" ? "text-amber-500" : "text-red-500"
                      }`}
                    >
                      {svc.status}
                    </span>
                    <p className="font-mono text-[11px] text-slate-400">
                      {svc.uptimePct}% uptime · {svc.responseTimeMs}ms
                    </p>
                  </div>
                </div>
                {svc.bars.length > 0 && (
                  <div className="flex gap-[3px] h-5">
                    {svc.bars.map((isUp, i) => (
                      <div
                        key={i}
                        className={`flex-1 rounded-[2px] ${isUp ? "bg-emerald-500/85" : "bg-red-500/85"}`}
                        title={isUp ? "Operational" : "Downtime"}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Recent Incidents */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold">Recent Incidents</h2>
          {data.incidents.length === 0 ? (
            <div className="surface-card p-6 text-center text-xs text-slate-400">
              No recent incidents reported.
            </div>
          ) : (
            data.incidents.map((inc) => (
              <div key={inc.id} className="surface-card p-5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">{inc.title}</span>
                  <span className="font-mono text-[11px] text-cyan-400">{inc.stage}</span>
                </div>
                <p className="text-slate-400">{inc.summary}</p>
                <p className="text-[11px] text-slate-500">
                  {inc.website} · {new Date(inc.startedAt).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>

        {!data.branding?.hideBranding && (
          <p className="text-center text-[11px] text-slate-500">
            Powered by SecureSitePro
          </p>
        )}
      </div>
    </div>
  );
}
