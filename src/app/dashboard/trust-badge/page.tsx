"use client";

import React, { useState } from "react";
import { Award, Check, Copy, ShieldCheck } from "lucide-react";
import { WEBSITES } from "@/lib/mock-data";

export default function TrustBadgeStudioPage() {
  const [domain, setDomain] = useState(WEBSITES[0].domain);
  const [style, setStyle] = useState<"pill" | "card">("pill");
  const [badgeTheme, setBadgeTheme] = useState<"dark" | "light" | "emerald">("dark");
  const [copied, setCopied] = useState(false);

  const snippet = `<script async src="https://cdn.securesitepro.io/badge.js" data-domain="${domain}" data-style="${style}" data-theme="${badgeTheme}"></script>`;

  const copyCode = () => {
    navigator.clipboard?.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const badgeColors =
    badgeTheme === "light"
      ? "bg-white text-slate-900 border-slate-200"
      : badgeTheme === "emerald"
      ? "bg-emerald-950/90 text-emerald-100 border-emerald-500/40"
      : "bg-[#0a1122] text-white border-blue-500/40";

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Award className="h-5 w-5 text-emerald-500" /> Live &ldquo;Verified Secure&rdquo; Trust Seal Studio
        </h1>
        <p className="text-xs text-slate-500">
          Embed a live real-time security & uptime verification badge on client websites to boost visitor trust and conversions.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Customizer */}
        <div className="surface-card p-6 space-y-4 text-xs">
          <div>
            <label className="block font-medium mb-1">Verified Website</label>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#081020] px-3.5 py-2.5 font-mono outline-none"
            >
              {WEBSITES.map((w) => (
                <option key={w.id} value={w.domain}>{w.domain}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1.5">Badge Layout</label>
              <div className="grid grid-cols-2 gap-1.5">
                {(["pill", "card"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStyle(s)}
                    className={`rounded-xl border py-2 capitalize font-semibold ${
                      style === s ? "border-blue-500 bg-blue-500/10 text-blue-500" : "border-slate-200 dark:border-slate-800 text-slate-500"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block font-medium mb-1.5">Color Theme</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(["dark", "light", "emerald"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setBadgeTheme(t)}
                    className={`rounded-xl border py-2 capitalize font-semibold ${
                      badgeTheme === t ? "border-blue-500 bg-blue-500/10 text-blue-500" : "border-slate-200 dark:border-slate-800 text-slate-500"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-400">Embed HTML Snippet</span>
              <button onClick={copyCode} className="inline-flex items-center gap-1 text-blue-500 font-semibold">
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : "Copy Code"}
              </button>
            </div>
            <pre className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 font-mono text-[11px] text-cyan-400 overflow-x-auto whitespace-pre-wrap">
              {snippet}
            </pre>
          </div>
        </div>

        {/* Live Preview Canvas */}
        <div className="surface-card p-6 flex flex-col items-center justify-center gap-6 bg-slate-100/70 dark:bg-[#070d1d]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Live Website Footer Preview</span>

          {style === "pill" ? (
            <div className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-2 shadow-xl ${badgeColors}`}>
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              <div className="leading-tight">
                <p className="text-xs font-bold">Verified Secure · 99.98% Uptime</p>
                <p className="text-[10px] opacity-70 font-mono">Protected by SecureSitePro · {domain}</p>
              </div>
            </div>
          ) : (
            <div className={`w-72 rounded-2xl border p-4 shadow-2xl space-y-2.5 ${badgeColors}`}>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-500">
                  <ShieldCheck className="h-4 w-4" /> Verified Safe
                </span>
                <span className="font-mono text-[10px] opacity-70">SSL A+ · 99.98%</span>
              </div>
              <p className="font-mono text-xs opacity-85">{domain}</p>
              <p className="text-[10px] opacity-60">Continuously monitored by SecureSitePro</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
