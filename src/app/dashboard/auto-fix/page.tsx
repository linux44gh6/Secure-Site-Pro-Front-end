"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, Copy, GitPullRequest, Sparkles, Terminal } from "lucide-react";
import { SeverityBadge } from "@/components/ui/Badges";

type StackKey = "nextjs" | "nginx" | "apache";

const FIXES = [
  {
    id: "fix-1",
    findingId: "FND-1042",
    title: "Block Public Access to /.env & Dotfiles",
    domain: "portal.orbitlogistics.net",
    severity: "Critical",
    repo: "orbit-freight/api-gateway",
    patches: {
      nginx: `# Add inside server { ... } block\n+ location ~ /\\.(?!well-known).* {\n+   deny all;\n+   return 404;\n+ }`,
      nextjs: `// next.config.ts\n+ async rewrites() {\n+   return { beforeFiles: [{ source: '/.env', destination: '/404' }] };\n+ }`,
      apache: `# .htaccess\n+ <FilesMatch "^\\.">\n+   Require all denied\n+ </FilesMatch>`,
    },
  },
  {
    id: "fix-2",
    findingId: "FND-1035",
    title: "Enforce Strict HSTS, CSP & X-Frame-Options Headers",
    domain: "app.finpulse.com",
    severity: "High",
    repo: "finpulse/saas-web",
    patches: {
      nextjs: `// next.config.ts -> headers()\n+ { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },\n+ { key: 'X-Frame-Options', value: 'DENY' },\n+ { key: 'X-Content-Type-Options', value: 'nosniff' },\n+ { key: 'Content-Security-Policy', value: "default-src 'self'; upgrade-insecure-requests" }`,
      nginx: `+ add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;\n+ add_header X-Frame-Options "DENY" always;\n+ add_header X-Content-Type-Options "nosniff" always;`,
      apache: `+ Header always set Strict-Transport-Security "max-age=63072000; includeSubDomains"\n+ Header always set X-Frame-Options "DENY"`,
    },
  },
];

export default function AutoFixPrPage() {
  const [selectedId, setSelectedId] = useState(FIXES[0].id);
  const [stack, setStack] = useState<StackKey>("nginx");
  const [prOpened, setPrOpened] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const selected = FIXES.find((f) => f.id === selectedId) || FIXES[0];
  const patchCode = selected.patches[stack];

  const openPr = () => {
    const prNum = Math.floor(410 + Math.random() * 90);
    setPrOpened((prev) => ({ ...prev, [selected.id]: `PR #${prNum} opened on ${selected.repo}` }));
  };

  const copyPatch = () => {
    navigator.clipboard?.writeText(patchCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <GitPullRequest className="h-5 w-5 text-cyan-500" /> 1-Click AI Auto-Fix Pull Requests
          </h1>
          <p className="text-xs text-slate-500">
            Generate production-ready security patches and open reviewable Pull Requests directly to GitHub or GitLab.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-500">
          <Sparkles className="h-3.5 w-3.5" /> Human-in-the-Loop PR Review
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-3">
          {FIXES.map((fix) => (
            <button
              key={fix.id}
              onClick={() => setSelectedId(fix.id)}
              className={`w-full text-left surface-card p-4 space-y-2 transition-all ${
                selected.id === fix.id ? "border-blue-500 ring-1 ring-blue-500/40" : "hover:border-blue-500/30"
              }`}
            >
              <div className="flex items-center justify-between">
                <SeverityBadge severity={fix.severity} />
                <span className="font-mono text-[11px] text-slate-400">{fix.findingId}</span>
              </div>
              <p className="text-xs font-bold">{fix.title}</p>
              <p className="font-mono text-[11px] text-cyan-500">{fix.repo}</p>
              {prOpened[fix.id] && (
                <p className="text-[11px] font-semibold text-emerald-500 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {prOpened[fix.id]}
                </p>
              )}
            </button>
          ))}
        </div>

        <div className="lg:col-span-3 surface-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-sm font-bold">{selected.title}</h2>
              <p className="font-mono text-[11px] text-slate-400">
                Target: {selected.domain} · Repo: {selected.repo}
              </p>
            </div>
            <div className="flex rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 text-[11px] font-semibold">
              {(["nginx", "nextjs", "apache"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStack(s)}
                  className={`rounded-md px-2.5 py-1 uppercase ${
                    stack === s ? "bg-blue-600 text-white" : "text-slate-500"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5 font-mono">
                <Terminal className="h-3.5 w-3.5 text-cyan-400" /> Generated Security Patch ({stack})
              </span>
              <button onClick={copyPatch} className="inline-flex items-center gap-1 hover:text-white">
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="font-mono text-xs text-emerald-400 overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {patchCode}
            </pre>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-slate-400">Branch: fix/securesitepro-{selected.findingId.toLowerCase()}</span>
            <button
              onClick={openPr}
              className="animate-shimmer inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <GitPullRequest className="h-4 w-4" />
              {prOpened[selected.id] ? "Pull Request Opened ✓" : "Create GitHub Pull Request"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
