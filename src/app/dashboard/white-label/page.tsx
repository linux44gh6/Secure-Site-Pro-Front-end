"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, ExternalLink, Globe, Loader2, Palette } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";

export default function WhiteLabelPage() {
  const { workspace } = useApp();
  const [brandName, setBrandName] = useState("SecureSitePro Workspace");
  const [customDomain, setCustomDomain] = useState("");
  const [accent, setAccent] = useState("#2563eb");
  const [hideBranding, setHideBranding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const colors = ["#2563eb", "#06b6d4", "#10b981", "#7c3aed", "#e11d48", "#f59e0b"];

  const loadConfig = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getWhiteLabel(workspace.id);
    if (!res.ok) {
      setError(res.error);
    } else if (res.data.config) {
      setBrandName(res.data.config.brandName || workspace.name);
      setCustomDomain(res.data.config.customDomain || "");
      setAccent(res.data.config.primaryColor || "#2563eb");
      setHideBranding(Boolean(res.data.config.hideBranding));
    }
    setLoading(false);
  }, [workspace.id, workspace.name]);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    setError(null);
    const res = await backendApi.updateWhiteLabel(
      { brandName, customDomain, primaryColor: accent, hideBranding },
      workspace.id
    );
    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">White-Label Branding</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              PostgreSQL Live
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Customize client portal domain, brand colors, logos, emails, and PDF reports for {workspace.name}.
          </p>
        </div>
        <Link
          href="/portal"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-blue-500/40"
        >
          Open Client Portal <ExternalLink className="h-3.5 w-3.5" />
        </Link>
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
          <p>Loading white-label config from PostgreSQL...</p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="surface-card p-6 space-y-5">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Palette className="h-4 w-4 text-blue-500" /> Agency Identity Configuration
            </h2>
            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Portal Brand Name</label>
                <input
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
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
                    placeholder="security.youragency.com"
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 font-mono outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-2">Primary Brand Color</label>
                <div className="flex gap-2.5">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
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
                <span>Remove &ldquo;Powered by SecureSitePro&rdquo; footer</span>
              </label>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {saved ? "Saved to PostgreSQL ✓" : "Save White-Label Settings"}
            </button>
          </div>

          <div className="surface-card overflow-hidden flex flex-col">
            <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] px-4 py-2.5 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>{customDomain ? `https://${customDomain}` : "https://portal.securesitepro.local"}</span>
              <span>Live Preview</span>
            </div>
            <div className="p-6 flex-1 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <BrandLogo name={brandName} subtitle="Client Portal" accentColor={accent} />
                <span className="rounded-lg px-3 py-1 text-xs font-semibold text-white" style={{ backgroundColor: accent }}>
                  Download Report
                </span>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-4 text-xs text-slate-500">
                Branded login screen, custom email alerts, and PDF reports inherit this saved PostgreSQL configuration.
              </div>
              {!hideBranding && (
                <p className="text-center text-[11px] text-slate-400">Powered by SecureSitePro</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
