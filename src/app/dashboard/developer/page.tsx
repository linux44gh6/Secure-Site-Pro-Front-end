"use client";

import React, { useState } from "react";
import { Check, Code2, Copy, KeyRound, Plus, Send, Trash2 } from "lucide-react";

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  scope: string;
  lastUsed: string;
}

const INITIAL_KEYS: ApiKey[] = [
  { id: "key-1", name: "CI/CD GitHub Actions Deploy Hook", prefix: "ssp_live_8f92a...e41c", scope: "read:sites, write:scans", lastUsed: "12 mins ago" },
  { id: "key-2", name: "Agency Billing & Reporting Sync", prefix: "ssp_live_3d10b...99a2", scope: "read:reports, read:clients", lastUsed: "3 hours ago" },
];

export default function DeveloperHubPage() {
  const [keys, setKeys] = useState<ApiKey[]>(INITIAL_KEYS);
  const [copied, setCopied] = useState<string | null>(null);
  const [webhookUrl, setWebhookUrl] = useState("https://hooks.abcdigital.agency/securesitepro");
  const [webhookStatus, setWebhookStatus] = useState<string | null>(null);

  const createKey = () => {
    const rand = Math.random().toString(36).slice(2, 7);
    setKeys([
      {
        id: `key-${Date.now()}`,
        name: "Custom Automation Token",
        prefix: `ssp_live_${rand}...7c2f`,
        scope: "read:all, trigger:scans",
        lastUsed: "Never used",
      },
      ...keys,
    ]);
  };

  const copyPrefix = (id: string, val: string) => {
    navigator.clipboard?.writeText(val);
    setCopied(id);
    setTimeout(() => setCopied(null), 1800);
  };

  const sendTestWebhook = () => {
    setWebhookStatus("Dispatching signed HMAC-SHA256 payload...");
    setTimeout(() => {
      setWebhookStatus("200 OK · Delivered in 142ms · X-SecureSitePro-Signature verified.");
    }, 700);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Code2 className="h-5 w-5 text-blue-500" /> Developer API Keys & Webhooks
          </h1>
          <p className="text-xs text-slate-500">
            Tenant-scoped REST API credentials and signed HMAC-SHA256 webhook testing for DevOps & agency automation.
          </p>
        </div>
        <button
          onClick={createKey}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" /> Generate Scoped API Key
        </button>
      </div>

      {/* API Keys */}
      <div className="surface-card overflow-x-auto">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 text-sm font-bold flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-cyan-500" /> Active Tenant API Keys
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Key Name</th>
              <th className="px-4 py-3">Token Prefix</th>
              <th className="px-4 py-3">Scopes</th>
              <th className="px-4 py-3">Last Used</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {keys.map((k) => (
              <tr key={k.id}>
                <td className="px-4 py-3.5 font-semibold">{k.name}</td>
                <td className="px-4 py-3.5 font-mono text-cyan-500">{k.prefix}</td>
                <td className="px-4 py-3.5 font-mono text-[11px] text-slate-400">{k.scope}</td>
                <td className="px-4 py-3.5 text-slate-400">{k.lastUsed}</td>
                <td className="px-4 py-3.5 text-right space-x-2">
                  <button
                    onClick={() => copyPrefix(k.id, k.prefix)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1 hover:border-blue-500"
                  >
                    {copied === k.id ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied === k.id ? "Copied" : "Copy"}
                  </button>
                  <button
                    onClick={() => setKeys((prev) => prev.filter((item) => item.id !== k.id))}
                    className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Webhook Playground */}
      <div className="surface-card p-6 space-y-4">
        <h2 className="text-sm font-bold">Signed Webhook Playground</h2>
        <div className="flex flex-wrap gap-2">
          <input
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            className="flex-1 min-w-[240px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 font-mono text-xs outline-none focus:border-blue-500"
          />
          <button
            onClick={sendTestWebhook}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-cyan-500"
          >
            <Send className="h-3.5 w-3.5" /> Send Test Event
          </button>
        </div>

        <pre className="rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-[11px] text-cyan-400 overflow-x-auto">
{`{
  "event": "security.finding.critical",
  "workspace_id": "ws-agency",
  "website": "portal.orbitlogistics.net",
  "finding_id": "FND-1042",
  "signature": "sha256=9f8e1a4b2c7d8e9f01a2b3c4d5e6f7a8..."
}`}
        </pre>

        {webhookStatus && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-mono text-emerald-500">
            {webhookStatus}
          </div>
        )}
      </div>
    </div>
  );
}
