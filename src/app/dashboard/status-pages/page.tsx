"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, Copy, ExternalLink, Globe, Layers, Loader2, Lock, Plus, Radio, Trash2, X } from "lucide-react";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";

interface StatusPageItem {
  id: string;
  title: string;
  slug: string;
  customDomain: string;
  visibility: string;
  isPublic: boolean;
  components: number;
}

export default function StatusPagesManager() {
  const { workspace } = useApp();
  const [pages, setPages] = useState<StatusPageItem[]>([]);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState("");
  const [visibility, setVisibility] = useState<"Public" | "Private">("Public");
  const [creating, setCreating] = useState(false);

  const loadPages = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getStatusPages(workspace.id);
    if (!res.ok) {
      setError(res.error);
      setPages([]);
    } else {
      setPages(res.data.pages || []);
      setSource(res.data.source || "");
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadPages();
  }, [loadPages]);

  const copySlug = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const createPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    setError(null);
    const res = await backendApi.createStatusPage(
      { title: title.trim(), customDomain: domain.trim() || undefined, visibility },
      workspace.id
    );
    setCreating(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setPages((prev) => [res.data.page, ...prev]);
    setTitle("");
    setDomain("");
    setShowCreate(false);
  };

  const removePage = async (id: string) => {
    const res = await backendApi.deleteStatusPage(id, workspace.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setPages((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
              <Radio className="h-5 w-5 text-emerald-500" /> Status Pages
            </h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Publish branded public or private reliability pages saved in PostgreSQL.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" /> New Status Page
        </button>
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
          <p>Loading status pages from PostgreSQL...</p>
        </div>
      ) : pages.length === 0 ? (
        <div className="surface-card py-16 text-center space-y-3 text-xs text-slate-400">
          <Radio className="h-7 w-7 text-slate-500 mx-auto" />
          <p className="font-semibold text-slate-300">No status pages created yet</p>
          <p>Click New Status Page to publish your first reliability hub.</p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {pages.map((p) => (
            <div key={p.id} className="surface-card overflow-hidden flex flex-col justify-between">
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold">{p.title}</h2>
                      <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
                        {p.isPublic ? <Globe className="h-2.5 w-2.5 text-emerald-500" /> : <Lock className="h-2.5 w-2.5 text-amber-500" />}
                        {p.visibility}
                      </span>
                    </div>
                    <p className="font-mono text-xs text-cyan-500">
                      {p.customDomain || `/status/${p.slug}`}
                    </p>
                  </div>
                  <button
                    onClick={() => removePage(p.id)}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-400 hover:border-red-500/50 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-blue-500" /> {p.components} Workspace Websites
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">slug: {p.slug}</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#081020]/70 px-5 py-3 text-xs">
                <button
                  onClick={() => copySlug(p.id, p.customDomain || `${window.location.origin}/status`)}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-500 hover:text-white"
                >
                  {copiedId === p.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy URL
                    </>
                  )}
                </button>
                <Link
                  href={`/status/${p.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600/10 border border-blue-500/25 px-3 py-1.5 font-semibold text-blue-500 hover:bg-blue-600 hover:text-white transition-colors"
                >
                  Preview Live <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <form onSubmit={createPage} className="w-full max-w-md surface-card p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Create Status Page</h2>
              <button type="button" onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Page Title (e.g. Acme Status)"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 outline-none focus:border-blue-500"
                required
              />
              <input
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="Custom Domain (optional: status.yourdomain.com)"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 font-mono outline-none focus:border-blue-500"
              />
              <div className="grid grid-cols-2 gap-2">
                {(["Public", "Private"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVisibility(v)}
                    className={`rounded-xl border py-2 font-semibold ${
                      visibility === v
                        ? "border-blue-500 bg-blue-500/10 text-blue-500"
                        : "border-slate-200 dark:border-slate-800 text-slate-500"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs">
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Publish Status Page
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
