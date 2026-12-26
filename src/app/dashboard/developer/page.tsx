"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, Check, Code2, Copy, KeyRound, Loader2, Plus, Send, Trash2 } from "lucide-react";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";

interface LiveApiKey {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  lastUsed: string;
  createdAt: string;
}

export default function DeveloperHubPage() {
  const { workspace } = useApp();
  const [keys, setKeys] = useState<LiveApiKey[]>([]);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newKeyName, setNewKeyName] = useState("");
  const [creating, setCreating] = useState(false);
  const [secretOnce, setSecretOnce] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookResult, setWebhookResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [testingHook, setTestingHook] = useState(false);

  const loadKeys = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getApiKeys(workspace.id);
    if (!res.ok) {
      setError(res.error);
      setKeys([]);
    } else {
      setKeys(res.data.apiKeys || []);
      setSource(res.data.source || "");
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadKeys();
  }, [loadKeys]);

  const createKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    setSecretOnce(null);
    const res = await backendApi.generateApiKey(
      newKeyName.trim() || "CI/CD Automation Token",
      ["read:sites", "write:scans"],
      workspace.id
    );
    setCreating(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setKeys((prev) => [res.data.apiKey, ...prev]);
    setSecretOnce(res.data.secretOnce);
    setNewKeyName("");
  };

  const revokeKey = async (id: string) => {
    const res = await backendApi.revokeApiKey(id, workspace.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setKeys((prev) => prev.filter((k) => k.id !== id));
  };

  const sendTestWebhook = async () => {
    if (!webhookUrl.trim()) return;
    setTestingHook(true);
    setWebhookResult(null);
    const res = await backendApi.testSignedWebhook(webhookUrl.trim(), workspace.id);
    setTestingHook(false);
    if (!res.ok) {
      setWebhookResult({ ok: false, text: res.error });
      return;
    }
    setWebhookResult({
      ok: res.data.delivered,
      text: `HTTP ${res.data.httpStatus} · Signature: ${res.data.signature.slice(0, 32)}...`,
    });
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Code2 className="h-5 w-5 text-blue-500" /> Developer API Keys & Webhooks
            </h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            SHA-256 hashed tenant API keys stored in PostgreSQL & real HMAC-SHA256 webhook tester.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Create Key Bar */}
      <form onSubmit={createKey} className="surface-card p-4 flex flex-wrap gap-3">
        <input
          value={newKeyName}
          onChange={(e) => setNewKeyName(e.target.value)}
          placeholder="Key name (e.g. GitHub Actions Deploy Hook)"
          className="flex-1 min-w-[220px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
        >
          {creating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-4 w-4" />}
          Generate API Key
        </button>
      </form>

      {secretOnce && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2 text-xs">
          <p className="font-bold text-emerald-400">Copy your new API key now — it will never be shown again:</p>
          <div className="rounded-lg bg-slate-950 p-3 font-mono text-cyan-400 flex items-center justify-between gap-2">
            <span className="break-all">{secretOnce}</span>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(secretOnce);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="shrink-0 inline-flex items-center gap-1 rounded bg-slate-800 px-2.5 py-1 text-slate-200"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}

      {/* API Keys Table */}
      <div className="surface-card overflow-x-auto">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 text-sm font-bold flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-cyan-500" /> Active Tenant API Keys
        </div>
        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-blue-500" /> Loading API keys...
          </div>
        ) : keys.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">No API keys created yet.</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Key Name</th>
                <th className="px-4 py-3">Token Prefix</th>
                <th className="px-4 py-3">Scopes</th>
                <th className="px-4 py-3">Last Used</th>
                <th className="px-4 py-3 text-right">Revoke</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {keys.map((k) => (
                <tr key={k.id}>
                  <td className="px-4 py-3.5 font-semibold">{k.name}</td>
                  <td className="px-4 py-3.5 font-mono text-cyan-500">{k.prefix}</td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400">{(k.scopes || []).join(", ")}</td>
                  <td className="px-4 py-3.5 text-slate-400">{k.lastUsed}</td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => revokeKey(k.id)}
                      className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-400 hover:border-red-500/50 hover:text-red-500"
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

      {/* Real Signed Webhook Tester */}
      <div className="surface-card p-6 space-y-4">
        <h2 className="text-sm font-bold">Live HMAC-SHA256 Webhook Tester</h2>
        <div className="flex flex-wrap gap-2">
          <input
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://webhook.site/your-unique-id"
            className="flex-1 min-w-[240px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 font-mono text-xs outline-none focus:border-blue-500"
          />
          <button
            onClick={sendTestWebhook}
            disabled={testingHook || !webhookUrl.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
          >
            {testingHook ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Send Signed Test
          </button>
        </div>
        {webhookResult && (
          <div
            className={`rounded-xl border p-3 text-xs font-mono ${
              webhookResult.ok
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                : "border-red-500/30 bg-red-500/10 text-red-400"
            }`}
          >
            {webhookResult.text}
          </div>
        )}
      </div>
    </div>
  );
}
