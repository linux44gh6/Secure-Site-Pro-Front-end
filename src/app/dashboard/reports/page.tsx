"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Download, FileText, Loader2, Printer } from "lucide-react";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";

const REPORT_TYPES = [
  { key: "EXECUTIVE_SUMMARY", name: "Workspace Executive Summary", category: "Client Reports", desc: "Websites, average security score, open findings & incidents." },
  { key: "SECURITY_AUDIT", name: "Security & Vulnerability Audit", category: "Security", desc: "All recorded PostgreSQL findings with severity and status." },
  { key: "UPTIME_SLA", name: "Uptime & SLA Status Report", category: "Uptime", desc: "Live status, security, performance & SEO scores per domain." },
];

export default function ReportsPage() {
  const { workspace } = useApp();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openBrandedPdf = async (typeKey: string, title: string) => {
    setBusyKey(`${typeKey}-pdf`);
    setError(null);
    setNotice(null);

    const [repRes, wlRes] = await Promise.all([
      backendApi.exportReport(typeKey, workspace.id),
      backendApi.getWhiteLabel(workspace.id),
    ]);
    setBusyKey(null);

    if (!repRes.ok) {
      setError(repRes.error);
      return;
    }

    const data = repRes.data;
    const brandName = wlRes.ok && wlRes.data.config?.brandName ? wlRes.data.config.brandName : workspace.name;
    const accent = wlRes.ok && wlRes.data.config?.primaryColor ? wlRes.data.config.primaryColor : "#2563eb";
    const hideBranding = Boolean(wlRes.ok && wlRes.data.config?.hideBranding);

    const websiteRows = (data.websites || [])
      .map(
        (w: any) => `
          <tr>
            <td><strong>${w.domain}</strong></td>
            <td>${w.status}</td>
            <td>${w.securityScore}/100</td>
            <td>${w.performanceScore}/100</td>
            <td>${w.seoScore}/100</td>
            <td>${w.verified ? "Verified" : "Unverified"}</td>
          </tr>`
      )
      .join("");

    const findingRows = (data.findings || [])
      .slice(0, 25)
      .map(
        (f: any) => `
          <tr>
            <td>${f.domain}</td>
            <td><strong>${f.severity}</strong></td>
            <td>${f.title}</td>
            <td>${f.status}</td>
          </tr>`
      )
      .join("");

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${brandName} — ${title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; margin: 40px; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid ${accent}; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 22px; font-weight: 800; color: ${accent}; }
    .meta { font-size: 12px; color: #64748b; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
    .card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
    .card-label { font-size: 11px; color: #64748b; text-transform: uppercase; }
    .card-val { font-size: 24px; font-weight: 800; margin-top: 4px; color: ${accent}; }
    h2 { font-size: 15px; margin: 24px 0 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }
    th { background: #f8fafc; font-size: 11px; text-transform: uppercase; color: #475569; }
    .footer { margin-top: 40px; font-size: 11px; color: #94a3b8; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">${brandName}</div>
      <div class="meta">${title} · Workspace: ${workspace.name}</div>
    </div>
    <div class="meta">Generated: ${new Date(data.exportedAt).toLocaleString()}</div>
  </div>
  <div class="grid">
    <div class="card"><div class="card-label">Websites</div><div class="card-val">${data.summary.totalWebsites}</div></div>
    <div class="card"><div class="card-label">Avg Security</div><div class="card-val">${data.summary.avgSecurityScore}/100</div></div>
    <div class="card"><div class="card-label">Findings</div><div class="card-val">${data.summary.totalFindings}</div></div>
    <div class="card"><div class="card-label">Incidents</div><div class="card-val">${data.summary.totalIncidents}</div></div>
  </div>
  <h2>Monitored Websites</h2>
  <table><thead><tr><th>Domain</th><th>Status</th><th>Security</th><th>Performance</th><th>SEO</th><th>Ownership</th></tr></thead><tbody>${websiteRows || '<tr><td colspan="6">No websites recorded.</td></tr>'}</tbody></table>
  <h2>Security Findings</h2>
  <table><thead><tr><th>Domain</th><th>Severity</th><th>Title</th><th>Status</th></tr></thead><tbody>${findingRows || '<tr><td colspan="4">No findings recorded.</td></tr>'}</tbody></table>
  ${hideBranding ? "" : '<div class="footer">Generated by SecureSitePro</div>'}
  <script>window.onload = () => setTimeout(() => window.print(), 250);</script>
</body>
</html>`;

    const win = window.open("", "_blank");
    if (!win) {
      setError("Popup blocked by browser. Allow popups to open the printable PDF report.");
      return;
    }
    win.document.write(html);
    win.document.close();
    setNotice(`Opened branded PDF report preview for ${title} (${brandName}).`);
  };

  const downloadReport = async (typeKey: string, format: "json" | "csv") => {
    setBusyKey(`${typeKey}-${format}`);
    setError(null);
    setNotice(null);
    const res = await backendApi.exportReport(typeKey, workspace.id);
    setBusyKey(null);
    if (!res.ok) {
      setError(res.error);
      return;
    }

    const data = res.data;
    let content = "";
    let mime = "application/json";
    if (format === "json") {
      content = JSON.stringify({ workspace: workspace.name, ...data }, null, 2);
    } else {
      mime = "text/csv;charset=utf-8";
      const header = "Domain,Status,SecurityScore,PerformanceScore,SeoScore,Verified\n";
      const rows = (data.websites || [])
        .map((w: any) =>
          [w.domain, w.status, w.securityScore, w.performanceScore, w.seoScore, w.verified].join(",")
        )
        .join("\n");
      content = header + rows;
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `securesitepro-${typeKey.toLowerCase()}-${workspace.id}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(
      `Downloaded live ${format.toUpperCase()} report (${data.summary.totalWebsites} websites, ${data.summary.totalFindings} findings, ${data.summary.totalIncidents} incidents).`
    );
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Reports & Analytics</h1>
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
            PostgreSQL Live Export
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Generate branded PDF reports (inherits White-Label settings), CSV, and JSON directly from PostgreSQL.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center gap-2 text-xs text-emerald-500 font-medium">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {REPORT_TYPES.map((rep) => (
          <div key={rep.key} className="surface-card p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-blue-500">
                  {rep.category}
                </span>
                <FileText className="h-4 w-4 text-slate-400" />
              </div>
              <h3 className="text-sm font-bold">{rep.name}</h3>
              <p className="text-xs text-slate-500">{rep.desc}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => openBrandedPdf(rep.key, rep.name)}
                disabled={busyKey === `${rep.key}-pdf`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              >
                {busyKey === `${rep.key}-pdf` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Printer className="h-3.5 w-3.5" />}
                PDF Report
              </button>
              <button
                onClick={() => downloadReport(rep.key, "csv")}
                disabled={busyKey === `${rep.key}-csv`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-semibold hover:border-blue-500/40 disabled:opacity-60"
              >
                CSV
              </button>
              <button
                onClick={() => downloadReport(rep.key, "json")}
                disabled={busyKey === `${rep.key}-json`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-semibold hover:border-blue-500/40 disabled:opacity-60"
                title="Export JSON"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
