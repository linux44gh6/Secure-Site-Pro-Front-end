"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Globe2, Info, Loader2, MailCheck, RefreshCw, ShieldAlert, ShieldCheck } from "lucide-react";
import { backendApi, type LiveWebsite } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";

interface ReputationResult {
  domain: string;
  ipv4: string[];
  checkedAt: string;
  feeds: { name: string; category: string; status: "clean" | "listed" | "requires_api_key"; detail: string }[];
  emailAuth: {
    spfPresent: boolean;
    spfRecord: string | null;
    dmarcPresent: boolean;
    dmarcRecord: string | null;
  };
}

export default function ReputationPage() {
  const { workspace } = useApp();
  const [sites, setSites] = useState<LiveWebsite[]>([]);
  const [domainInput, setDomainInput] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReputationResult | null>(null);

  const loadSites = useCallback(async () => {
    const res = await backendApi.getWebsites(workspace.id);
    if (res.ok && res.data.websites?.length) {
      setSites(res.data.websites);
      setDomainInput((prev) => prev || res.data.websites[0].domain);
    }
  }, [workspace.id]);

  useEffect(() => {
    loadSites();
  }, [loadSites]);

  const checkNow = async (targetDomain?: string) => {
    const d = (targetDomain ?? domainInput).trim();
    if (!d) return;
    setChecking(true);
    setError(null);
    const res = await backendApi.checkReputation(d, workspace.id);
    setChecking(false);
    if (!res.ok) {
      setError(res.error);
      setResult(null);
      return;
    }
    setResult(res.data);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Globe2 className="h-5 w-5 text-blue-500" /> Domain & IP Reputation / Blacklist Monitor
            </h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              Live DNSBL + Email Auth
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Live Spamhaus DBL blacklist lookup, resolved IPv4, and real SPF/DMARC email spoofing checks.
          </p>
        </div>
      </div>

      <div className="surface-card p-5 flex flex-wrap items-center gap-3">
        {sites.length > 0 && (
          <select
            value={domainInput}
            onChange={(e) => setDomainInput(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3 py-2 text-xs font-mono outline-none"
          >
            {sites.map((w) => (
              <option key={w.id} value={w.domain}>{w.domain}</option>
            ))}
          </select>
        )}
        <input
          value={domainInput}
          onChange={(e) => setDomainInput(e.target.value)}
          placeholder="Enter domain (e.g. cloudflare.com)..."
          className="flex-1 min-w-[220px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs font-mono outline-none focus:border-blue-500"
        />
        <button
          onClick={() => checkNow()}
          disabled={checking || !domainInput.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {checking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          {checking ? "Checking Live DNS..." : "Check Reputation"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!result ? (
        <div className="surface-card py-16 text-center space-y-2 text-xs text-slate-400">
          <Globe2 className="h-7 w-7 text-slate-500 mx-auto" />
          <p>Enter a domain above and click Check Reputation to run live DNSBL, SPF & DMARC checks.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="surface-card p-5">
              <p className="text-xs text-slate-500">Resolved IPv4</p>
              <p className="mt-1 text-lg font-mono font-bold break-all">
                {result.ipv4.length > 0 ? result.ipv4.join(", ") : "None"}
              </p>
            </div>
            <div className="surface-card p-5">
              <p className="text-xs text-slate-500">SPF Record</p>
              <p className={`mt-1 text-lg font-bold ${result.emailAuth.spfPresent ? "text-emerald-500" : "text-amber-500"}`}>
                {result.emailAuth.spfPresent ? "Configured ✓" : "Missing"}
              </p>
            </div>
            <div className="surface-card p-5">
              <p className="text-xs text-slate-500">DMARC Policy</p>
              <p className={`mt-1 text-lg font-bold ${result.emailAuth.dmarcPresent ? "text-emerald-500" : "text-amber-500"}`}>
                {result.emailAuth.dmarcPresent ? "Configured ✓" : "Missing"}
              </p>
            </div>
          </div>

          <div className="surface-card p-5 space-y-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Threat Intelligence Feeds —{" "}
              <span className="font-mono text-blue-500">{result.domain}</span>
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {result.feeds.map((feed) => (
                <div
                  key={feed.name}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-xs"
                >
                  <div>
                    <p className="font-semibold">{feed.name}</p>
                    <p className="text-[11px] text-slate-400">{feed.detail}</p>
                  </div>
                  {feed.status === "clean" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500 shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Clean
                    </span>
                  ) : feed.status === "listed" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-red-500 shrink-0">
                      <ShieldAlert className="h-3.5 w-3.5" /> Listed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-slate-400 shrink-0">
                      <Info className="h-3.5 w-3.5" /> API Key Needed
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card p-5 space-y-3 text-xs">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <MailCheck className="h-4 w-4 text-cyan-500" /> Raw Email Auth Records
            </h2>
            <div className="space-y-2">
              <div className="rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-cyan-400 break-all">
                SPF: {result.emailAuth.spfRecord || "Not found"}
              </div>
              <div className="rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-cyan-400 break-all">
                DMARC: {result.emailAuth.dmarcRecord || "Not found"}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
