"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileJson2,
  Loader2,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  Webhook,
  X,
  XCircle,
} from "lucide-react";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";
import { StatusBadge } from "@/components/ui/Badges";

interface LiveApiMonitor {
  id: string;
  name: string;
  method: string;
  endpoint: string;
  environment: string;
  expectedStatus: number;
  lastStatusCode: number | null;
  lastLatencyMs: number | null;
  status: string;
  createdAt: string;
}

interface DiscoveredEndpoint {
  name: string;
  method: string;
  endpoint: string;
  path: string;
  tag: string;
}

export default function ApiMonitoringPage() {
  const { workspace } = useApp();
  const [monitors, setMonitors] = useState<LiveApiMonitor[]>([]);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testNotice, setTestNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Add single monitor modal
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [endpoint, setEndpoint] = useState("");
  const [method, setMethod] = useState("GET");
  const [expectedStatus, setExpectedStatus] = useState(200);
  const [adding, setAdding] = useState(false);

  // OpenAPI / Swagger Auto-Import modal
  const [showImport, setShowImport] = useState(false);
  const [importMode, setImportMode] = useState<"url" | "json">("url");
  const [specUrl, setSpecUrl] = useState("");
  const [rawJson, setRawJson] = useState("");
  const [baseUrlOverride, setBaseUrlOverride] = useState("");
  const [discovering, setDiscovering] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [discovered, setDiscovered] = useState<{
    title: string;
    version: string;
    endpoints: DiscoveredEndpoint[];
  } | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [importing, setImporting] = useState(false);
  const [filterText, setFilterText] = useState("");

  const loadMonitors = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getApiMonitors(workspace.id);
    if (!res.ok) {
      setError(res.error);
      setMonitors([]);
    } else {
      setMonitors(res.data.monitors || []);
      setSource(res.data.source || "");
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadMonitors();
  }, [loadMonitors]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !endpoint.trim()) return;
    setAdding(true);
    setError(null);
    const targetUrl = endpoint.trim().startsWith("http")
      ? endpoint.trim()
      : `https://${endpoint.trim()}`;
    const res = await backendApi.createApiMonitor(
      { name: name.trim(), endpoint: targetUrl, method, expectedStatus: Number(expectedStatus) || 200 },
      workspace.id
    );
    setAdding(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setMonitors((prev) => [res.data.monitor, ...prev]);
    setTestNotice({
      ok: res.data.liveTest.ok,
      text: `Added ${res.data.monitor.name} — initial live test returned HTTP ${res.data.liveTest.statusCode} in ${res.data.liveTest.latencyMs}ms.`,
    });
    setName("");
    setEndpoint("");
    setShowAdd(false);
  };

  const handleDiscover = async () => {
    setImportError(null);
    setDiscovering(true);
    setDiscovered(null);
    const res = await backendApi.discoverOpenApi(
      importMode === "url"
        ? { url: specUrl.trim() }
        : { rawJson, baseUrl: baseUrlOverride.trim() || undefined },
      workspace.id
    );
    setDiscovering(false);
    if (!res.ok) {
      setImportError(res.error);
      return;
    }
    setDiscovered({
      title: res.data.title,
      version: res.data.version,
      endpoints: res.data.endpoints,
    });
    setSelectedKeys(new Set(res.data.endpoints.map((e) => `${e.method}::${e.endpoint}`)));
  };

  const handleBulkImport = async () => {
    if (!discovered) return;
    const chosen = discovered.endpoints.filter((e) => selectedKeys.has(`${e.method}::${e.endpoint}`));
    if (chosen.length === 0) return;
    setImporting(true);
    setImportError(null);
    const res = await backendApi.bulkImportApiMonitors(chosen, workspace.id);
    setImporting(false);
    if (!res.ok) {
      setImportError(res.error);
      return;
    }
    setTestNotice({
      ok: true,
      text: `Imported ${res.data.importedCount} API endpoint(s) from ${discovered.title}${
        res.data.skippedDuplicates > 0 ? ` (${res.data.skippedDuplicates} duplicates skipped)` : ""
      }.`,
    });
    setShowImport(false);
    setDiscovered(null);
    setSpecUrl("");
    setRawJson("");
    loadMonitors();
  };

  const runTest = async (id: string, apiName: string) => {
    setTestingId(id);
    setTestNotice(null);
    const res = await backendApi.testStoredApiMonitor(id, workspace.id);
    setTestingId(null);
    if (!res.ok) {
      setTestNotice({ ok: false, text: res.error });
      return;
    }
    setMonitors((prev) => prev.map((m) => (m.id === id ? res.data.monitor : m)));
    setTestNotice({
      ok: res.data.liveTest.matchedExpected,
      text: `${apiName}: HTTP ${res.data.liveTest.statusCode} (expected ${res.data.liveTest.expectedStatus}) · ${res.data.liveTest.latencyMs}ms`,
    });
  };

  const removeMonitor = async (id: string) => {
    const res = await backendApi.deleteApiMonitor(id, workspace.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setMonitors((prev) => prev.filter((m) => m.id !== id));
  };

  const methodColor = (m: string) => {
    if (m === "GET") return "bg-emerald-500/15 text-emerald-500";
    if (m === "POST") return "bg-blue-500/15 text-blue-500";
    if (m === "PUT" || m === "PATCH") return "bg-amber-500/15 text-amber-500";
    return "bg-red-500/15 text-red-500";
  };

  const filteredDiscovered = (discovered?.endpoints || []).filter(
    (e) =>
      e.endpoint.toLowerCase().includes(filterText.toLowerCase()) ||
      e.name.toLowerCase().includes(filterText.toLowerCase()) ||
      e.method.toLowerCase().includes(filterText.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">API Monitoring & Testing</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Auto-discover hundreds of endpoints via OpenAPI / Swagger or test individual REST APIs live.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={loadMonitors}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-blue-500/50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            onClick={() => {
              setImportError(null);
              setShowImport(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-400 hover:bg-cyan-500/20"
          >
            <FileJson2 className="h-4 w-4" /> Auto-Import OpenAPI
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" /> Add Endpoint
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {testNotice && (
        <div
          className={`rounded-xl border p-3.5 flex items-center justify-between text-xs ${
            testNotice.ok
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
              : "border-red-500/30 bg-red-500/10 text-red-400"
          }`}
        >
          <span className="flex items-center gap-2 font-semibold">
            {testNotice.ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            {testNotice.text}
          </span>
          <button onClick={() => setTestNotice(null)} className="underline">Dismiss</button>
        </div>
      )}

      <div className="surface-card overflow-x-auto">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            <p>Loading API monitors from PostgreSQL...</p>
          </div>
        ) : monitors.length === 0 ? (
          <div className="py-16 text-center space-y-3 text-xs text-slate-400">
            <Webhook className="h-7 w-7 text-slate-500 mx-auto" />
            <p className="font-semibold text-slate-300">No API endpoints monitored yet</p>
            <p>Import hundreds of routes in 1 click using OpenAPI / Swagger or add a single endpoint.</p>
            <div className="flex justify-center gap-2">
              <button
                onClick={() => setShowImport(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-400"
              >
                <FileJson2 className="h-3.5 w-3.5" /> Auto-Import OpenAPI
              </button>
              <button
                onClick={() => setShowAdd(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Add Single Endpoint
              </button>
            </div>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Endpoint ({monitors.length})</th>
                <th className="px-4 py-3">Env</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">HTTP / Expected</th>
                <th className="px-4 py-3">Latency</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {monitors.map((api) => (
                <tr key={api.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${methodColor(api.method)}`}>
                        {api.method}
                      </span>
                      <span className="font-semibold">{api.name}</span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-slate-400 break-all">{api.endpoint}</p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-400">{api.environment}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={api.status} /></td>
                  <td className="px-4 py-3.5 font-mono font-bold">
                    {api.lastStatusCode ?? "—"} <span className="text-slate-500 font-normal">/ {api.expectedStatus}</span>
                  </td>
                  <td className="px-4 py-3.5 font-mono">{api.lastLatencyMs ? `${api.lastLatencyMs} ms` : "—"}</td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                    <button
                      onClick={() => runTest(api.id, api.name)}
                      disabled={testingId === api.id}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600/15 border border-blue-500/30 px-2.5 py-1.5 text-xs font-semibold text-blue-500 hover:bg-blue-600 hover:text-white transition-colors disabled:opacity-50"
                    >
                      {testingId === api.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3" />}
                      Run Test
                    </button>
                    <button
                      onClick={() => removeMonitor(api.id)}
                      title="Delete endpoint"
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

      {/* Auto-Import OpenAPI / Swagger Modal */}
      {showImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto surface-card p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold flex items-center gap-2">
                  <FileJson2 className="h-4 w-4 text-cyan-400" /> Auto-Import OpenAPI / Swagger
                </h2>
                <p className="text-xs text-slate-500">
                  Discover and bulk-import all API routes in one click instead of adding them manually.
                </p>
              </div>
              <button onClick={() => setShowImport(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setImportMode("url")}
                className={`rounded-xl border py-2 font-semibold ${
                  importMode === "url" ? "border-cyan-500 bg-cyan-500/10 text-cyan-400" : "border-slate-200 dark:border-slate-800 text-slate-500"
                }`}
              >
                Auto-Discover from URL
              </button>
              <button
                type="button"
                onClick={() => setImportMode("json")}
                className={`rounded-xl border py-2 font-semibold ${
                  importMode === "json" ? "border-cyan-500 bg-cyan-500/10 text-cyan-400" : "border-slate-200 dark:border-slate-800 text-slate-500"
                }`}
              >
                Paste Swagger / OpenAPI JSON
              </button>
            </div>

            {importMode === "url" ? (
              <div className="flex gap-2">
                <input
                  value={specUrl}
                  onChange={(e) => setSpecUrl(e.target.value)}
                  placeholder="https://petstore3.swagger.io/api/v3/openapi.json"
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs font-mono outline-none focus:border-cyan-500"
                />
                <button
                  onClick={handleDiscover}
                  disabled={discovering || !specUrl.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {discovering && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Discover
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  value={baseUrlOverride}
                  onChange={(e) => setBaseUrlOverride(e.target.value)}
                  placeholder="Optional Base URL (e.g. https://api.yoursite.com)"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs font-mono outline-none focus:border-cyan-500"
                />
                <textarea
                  rows={5}
                  value={rawJson}
                  onChange={(e) => setRawJson(e.target.value)}
                  placeholder='{"openapi": "3.0.0", "paths": { ... }}'
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent p-3 text-xs font-mono outline-none focus:border-cyan-500"
                />
                <button
                  onClick={handleDiscover}
                  disabled={discovering || !rawJson.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {discovering && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Parse JSON Endpoints
                </button>
              </div>
            )}

            {importError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
                {importError}
              </div>
            )}

            {discovered && (
              <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <p className="font-bold">
                    {discovered.title} <span className="text-slate-400 font-normal">v{discovered.version} · {discovered.endpoints.length} found</span>
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedKeys(new Set(discovered.endpoints.map((e) => `${e.method}::${e.endpoint}`)))}
                      className="text-cyan-400 hover:underline"
                    >
                      Select All
                    </button>
                    <button onClick={() => setSelectedKeys(new Set())} className="text-slate-400 hover:underline">
                      Clear
                    </button>
                  </div>
                </div>
                <input
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  placeholder="Filter discovered routes..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-1.5 text-xs outline-none"
                />
                <div className="max-h-60 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
                  {filteredDiscovered.map((ep) => {
                    const key = `${ep.method}::${ep.endpoint}`;
                    const checked = selectedKeys.has(key);
                    return (
                      <label key={key} className="flex items-center gap-3 px-3 py-2 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = new Set(selectedKeys);
                            if (checked) next.delete(key);
                            else next.add(key);
                            setSelectedKeys(next);
                          }}
                        />
                        <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold shrink-0 ${methodColor(ep.method)}`}>
                          {ep.method}
                        </span>
                        <span className="font-mono text-[11px] truncate flex-1">{ep.endpoint}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={handleBulkImport}
                    disabled={importing || selectedKeys.size === 0}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {importing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Import {selectedKeys.size} Selected Endpoint(s)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Single Endpoint Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <form onSubmit={handleAdd} className="w-full max-w-md surface-card p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Add API Endpoint Monitor</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Monitor Name (e.g. GitHub Public API)"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs outline-none focus:border-blue-500"
              required
            />
            <input
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              placeholder="https://api.github.com/zen"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs font-mono outline-none focus:border-blue-500"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#081020] px-3 py-2 text-xs font-mono"
              >
                {["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <input
                type="number"
                value={expectedStatus}
                onChange={(e) => setExpectedStatus(Number(e.target.value))}
                placeholder="200"
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-xs font-mono"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs">
                Cancel
              </button>
              <button
                type="submit"
                disabled={adding}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                {adding && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Test & Save Endpoint
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
