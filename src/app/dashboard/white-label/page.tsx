"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, ExternalLink, Globe, Palette } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function WhiteLabelPage() {
  const [agencyName, setAgencyName] = useState("ABC Digital Security");
  const [customDomain, setCustomDomain] = useState("security.abcdigital.agency");
  const [accent, setAccent] = useState("#2563eb");
  const [hideBranding, setHideBranding] = useState(true);
  const [saved, setSaved] = useState(false);

  const colors = ["#2563eb", "#06b6d4", "#10b981", "#7c3aed", "#e11d48", "#f59e0b"];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">White-Label Branding</h1>
          <p className="text-xs text-slate-500">
            Customize client portal domain, brand colors, logos, emails, and PDF reports for your agency.
          </p>
        </div>
        <Link
          href="/portal"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-blue-500/40"
        >
          Open Client Portal <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Settings Form */}
        <div className="surface-card p-6 space-y-5">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Palette className="h-4 w-4 text-blue-500" /> Agency Identity Configuration
          </h2>
          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-medium mb-1">Portal Brand Name</label>
              <input
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Custom Portal Domain (CNAME)</label>
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-slate-400" />
                <input
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 font-mono outline-none focus:border-blue-500"
                />
              </div>
              <p className="mt-1 text-[11px] text-emerald-500">CNAME Verified → edge.securesitepro.io (Auto SSL Active)</p>
            </div>
            <div>
              <label className="block font-medium mb-2">Primary Brand Color</label>
              <div className="flex gap-2.5">
                {colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setAccent(c)}
                    className="h-8 w-8 rounded-xl flex items-center justify-center text-white shadow-sm"
                    style={{ backgroundColor: c }}
                  >
                    {accent === c && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input type="checkbox" checked={hideBranding} onChange={(e) => setHideBranding(e.target.checked)} />
              <span>Remove &ldquo;Powered by SecureSitePro&rdquo; footer (Agency Plan+)</span>
            </label>
          </div>
          <button
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 2500);
            }}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            {saved ? "Branding Saved ✓" : "Save White-Label Settings"}
          </button>
        </div>

        {/* Live Portal Preview */}
        <div className="surface-card overflow-hidden flex flex-col">
          <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] px-4 py-2.5 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>https://{customDomain}</span>
            <span>Live Client Preview</span>
          </div>
          <div className="p-6 flex-1 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <BrandLogo name={agencyName} subtitle="Client Portal" accentColor={accent} />
              <span className="rounded-lg px-3 py-1 text-xs font-semibold text-white" style={{ backgroundColor: accent }}>
                Download Report
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-[11px] text-slate-400">Assigned Websites</p>
                <p className="mt-1 text-xl font-bold">5 Active</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-[11px] text-slate-400">Security Score</p>
                <p className="mt-1 text-xl font-bold" style={{ color: accent }}>94 / 100</p>
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-4 text-xs text-slate-500">
              Branded login screen, custom SMTP email alerts, and PDF reports automatically inherit this identity.
            </div>
            {!hideBranding && (
              <p className="text-center text-[11px] text-slate-400">Powered by SecureSitePro</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
