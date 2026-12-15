"use client";

import React, { useState } from "react";
import { CheckCircle2, Globe2, MailCheck, RefreshCw, ShieldAlert, ShieldCheck } from "lucide-react";
import { WEBSITES } from "@/lib/mock-data";

const FEEDS = [
  { name: "Google Safe Browsing", category: "Malware & Phishing", clean: true },
  { name: "Spamhaus DBL / ZEN", category: "Domain & IP Blacklist", clean: true },
  { name: "PhishTank Intelligence", category: "Phishing URLs", clean: true },
  { name: "VirusTotal (72 Engines)", category: "Multi-AV Reputation", clean: true },
  { name: "AbuseIPDB", category: "Server IP Reputation", clean: false },
  { name: "Norton Safe Web", category: "Consumer Trust", clean: true },
];

export default function ReputationPage() {
  const [selectedSite, setSelectedSite] = useState(WEBSITES[0].domain);
  const [checking, setChecking] = useState(false);

  const recheck = () => {
    setChecking(true);
    setTimeout(() => setChecking(false), 900);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Globe2 className="h-5 w-5 text-blue-500" /> Domain & IP Reputation / Blacklist Monitor
          </h1>
          <p className="text-xs text-slate-500">
            Continuous monitoring across 60+ global threat intelligence blacklists and email deliverability authentication.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedSite}
            onChange={(e) => setSelectedSite(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3 py-2 text-xs font-mono outline-none"
          >
            {WEBSITES.map((w) => (
              <option key={w.id} value={w.domain}>{w.domain}</option>
            ))}
          </select>
          <button
            onClick={recheck}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} />
            {checking ? "Checking 60+ Feeds..." : "Re-check Now"}
          </button>
        </div>
      </div>

      {/* Reputation Scorecards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Blacklist Status</p>
          <p className="mt-1 text-2xl font-bold text-emerald-500">59 / 60 Clean</p>
          <p className="text-[11px] text-amber-500 mt-1">1 shared IP advisory on AbuseIPDB</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Email Trust Score (SPF / DKIM / DMARC)</p>
          <p className="mt-1 text-2xl font-bold text-cyan-400">96 / 100</p>
          <p className="text-[11px] text-slate-400 mt-1">Policy: p=quarantine · BIMI ready</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Resolved Server IPv4</p>
          <p className="mt-1 text-2xl font-mono font-bold">104.21.48.192</p>
          <p className="text-[11px] text-emerald-500 mt-1">Protected behind Cloudflare Edge</p>
        </div>
      </div>

      {/* Threat Feeds Grid */}
      <div className="surface-card p-5 space-y-4">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-500" /> Threat Intelligence & Blacklist Feeds for{" "}
          <span className="font-mono text-blue-500">{selectedSite}</span>
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {FEEDS.map((feed) => (
            <div
              key={feed.name}
              className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-xs"
            >
              <div>
                <p className="font-semibold">{feed.name}</p>
                <p className="text-[11px] text-slate-400">{feed.category}</p>
              </div>
              {feed.clean ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Clean
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-500">
                  <ShieldAlert className="h-3.5 w-3.5" /> Advisory
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Email Authentication */}
      <div className="surface-card p-5 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <MailCheck className="h-4 w-4 text-cyan-500" /> Email Spoofing & Deliverability Checks
        </h2>
        <div className="grid gap-3 sm:grid-cols-4 text-xs">
          {[
            { name: "SPF Record", val: "v=spf1 include:_spf...", ok: true },
            { name: "DKIM Signature", val: "2048-bit RSA Valid", ok: true },
            { name: "DMARC Policy", val: "p=quarantine; pct=100", ok: true },
            { name: "BIMI Logo", val: "Not configured", ok: false },
          ].map((item) => (
            <div key={item.name} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="font-bold">{item.name}</p>
              <p className="mt-1 font-mono text-[11px] text-slate-400 truncate">{item.val}</p>
              <p className={`mt-2 text-[11px] font-semibold ${item.ok ? "text-emerald-500" : "text-amber-500"}`}>
                {item.ok ? "Verified ✓" : "Recommended"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
