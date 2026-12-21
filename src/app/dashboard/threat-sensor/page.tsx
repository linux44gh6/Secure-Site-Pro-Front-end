"use client";

import React, { useState } from "react";
import { Ban, BookOpen, Check, Copy, Radar, ShieldAlert, ShieldCheck, Terminal, Zap } from "lucide-react";
import { SeverityBadge } from "@/components/ui/Badges";
import { LivePulseDot } from "@/components/ui/MotionWidgets";
import { apiRequest } from "@/lib/api";

interface ThreatEvent {
  id: string;
  domain: string;
  attackerIp: string;
  country: string;
  attackType: string;
  severity: string;
  path: string;
  payload: string;
  userAgent: string;
  actionTaken: string;
  detectedAt: string;
}

const INITIAL_EVENTS: ThreatEvent[] = [
  {
    id: "THR-901",
    domain: "shop.apexcommerce.io",
    attackerIp: "185.220.101.4",
    country: "Germany",
    attackType: "HONEYPOT_TRAP",
    severity: "Critical",
    path: "/admin-backup.sql",
    payload: "Direct hit on SecureSitePro Honeypot Canary Trap",
    userAgent: "sqlmap/1.8.4",
    actionTaken: "Auto-Blocked & Owner Alerted",
    detectedAt: "4 mins ago",
  },
  {
    id: "THR-900",
    domain: "app.finpulse.com",
    attackerIp: "91.134.208.17",
    country: "France",
    attackType: "SQLI",
    severity: "Critical",
    path: "/api/v1/login",
    payload: "email=admin' OR 1=1--",
    userAgent: "python-requests/2.31",
    actionTaken: "Blocked by Sensor Middleware",
    detectedAt: "19 mins ago",
  },
  {
    id: "THR-898",
    domain: "portal.orbitlogistics.net",
    attackerIp: "45.155.205.88",
    country: "Netherlands",
    attackType: "RECON_SCAN",
    severity: "High",
    path: "/.env.production",
    payload: "Automated dotfile & credential scanner probe",
    userAgent: "Nuclei Scanner",
    actionTaken: "Owner Alerted",
    detectedAt: "42 mins ago",
  },
];

const SNIPPETS = {
  nextjs: `// middleware.ts (Works WITHOUT Cloudflare!)
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const HONEYPOTS = ['/admin-backup.sql', '/.env.bak', '/api/debug-keys'];
const ATTACK_RX = /(union\\s+select|or\\s+1=1|<script|\\.\\.\\/)/i;

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname + req.nextUrl.search;
  if (HONEYPOTS.some((h) => path.includes(h)) || ATTACK_RX.test(path)) {
    fetch('https://api.securesitepro.io/api/v1/security/telemetry/ingest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': 'ssp_live_your_key' },
      body: JSON.stringify({ domain: req.nextUrl.hostname, attackerIp: req.headers.get('x-forwarded-for') || 'unknown', path }),
    }).catch(() => {});
    return new NextResponse('Blocked by SecureSitePro Sensor', { status: 403 });
  }
  return NextResponse.next();
}`,
  express: `// Express.js 1-Line Own-WAF Sensor (No Cloudflare Required)
app.use((req, res, next) => {
  const target = req.originalUrl;
  if (/(\\/admin-backup\\.sql|\\.env|union\\s+select|<script)/i.test(target)) {
    fetch('https://api.securesitepro.io/api/v1/security/telemetry/ingest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': 'ssp_live_your_key' },
      body: JSON.stringify({ domain: req.hostname, attackerIp: req.ip, path: target }),
    }).catch(() => {});
    return res.status(403).send('Blocked by SecureSitePro');
  }
  next();
});`,
  wordpress: `// WordPress / PHP mu-plugin (wp-content/mu-plugins/securesitepro-sensor.php)
<?php
$uri = $_SERVER['REQUEST_URI'] ?? '';
if (preg_match('/(admin-backup\\.sql|\\.env|union\\s+select|<script)/i', $uri)) {
  wp_remote_post('https://api.securesitepro.io/api/v1/security/telemetry/ingest', [
    'blocking' => false,
    'headers' => ['Content-Type' => 'application/json', 'x-api-key' => 'ssp_live_your_key'],
    'body' => json_encode(['domain' => $_SERVER['HTTP_HOST'], 'attackerIp' => $_SERVER['REMOTE_ADDR'], 'path' => $uri]),
  ]);
  http_response_code(403); exit('Blocked by SecureSitePro');
}`,
  nestjs: `// NestJS Global Middleware (securesitepro-sensor.middleware.ts)
import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';

@Injectable()
export class SecureSiteProSensor implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const target = req.originalUrl;
    if (/(\\/admin-backup\\.sql|\\.env|union\\s+select|<script|\\.\\.\\/)/i.test(target)) {
      fetch('https://api.securesitepro.io/api/v1/security/telemetry/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': 'ssp_live_your_key' },
        body: JSON.stringify({ domain: req.hostname, attackerIp: req.ip, path: target }),
      }).catch(() => {});
      return res.status(403).json({ error: 'Blocked by SecureSitePro Sensor' });
    }
    next();
  }
}`,
  fastapi: `# Python FastAPI Middleware (main.py — Works WITHOUT Cloudflare!)
import re, httpx
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

ATTACK_RX = re.compile(r"(/admin-backup\\.sql|\\.env|union\\s+select|<script|\\.\\./)", re.I)

@app.middleware("http")
async def securesitepro_sensor(request: Request, call_next):
    path = f"{request.url.path}?{request.url.query}" if request.url.query else request.url.path
    if ATTACK_RX.search(path):
        async with httpx.AsyncClient(timeout=2.0) as client:
            await client.post(
                "https://api.securesitepro.io/api/v1/security/telemetry/ingest",
                headers={"x-api-key": "ssp_live_your_key"},
                json={"domain": request.url.hostname, "attackerIp": request.client.host, "path": path},
            )
        return JSONResponse({"error": "Blocked by SecureSitePro Sensor"}, status_code=403)
    return await call_next(request)`,
  django: `# Python Django Middleware (middleware/securesitepro.py)
import re, threading, requests
from django.http import HttpResponseForbidden

ATTACK_RX = re.compile(r"(/admin-backup\\.sql|\\.env|union\\s+select|<script|\\.\\./)", re.I)

class SecureSiteProMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        path = request.get_full_path()
        if ATTACK_RX.search(path):
            payload = {"domain": request.get_host(), "attackerIp": request.META.get("REMOTE_ADDR"), "path": path}
            threading.Thread(target=lambda: requests.post(
                "https://api.securesitepro.io/api/v1/security/telemetry/ingest",
                headers={"x-api-key": "ssp_live_your_key"}, json=payload, timeout=2
            ), daemon=True).start()
            return HttpResponseForbidden("Blocked by SecureSitePro Sensor")
        return self.get_response(request)`,
  nginx: `# Universal Nginx Edge Rule (Protects ANY Stack: Go, Java, Laravel, Python, Node)
location ~* (admin-backup\\.sql|\\.env|\\.git|wp-config\\.php\\.old) {
    return 403;
}
# Forward 403 security logs to SecureSitePro Agent or Syslog webhook`,
};

const INSTALL_GUIDES: Record<
  "nextjs" | "nestjs" | "express" | "fastapi" | "django" | "wordpress" | "nginx",
  { filePath: string; steps: string[]; testTip: string }
> = {
  nextjs: {
    filePath: "src/middleware.ts (or root middleware.ts if not using /src)",
    steps: [
      "Create or open `src/middleware.ts` in your Next.js project.",
      "Replace `ssp_live_your_key` with your API key from Dashboard → Developer API.",
      "Paste the code below, save, and deploy (`npm run build` / Vercel).",
    ],
    testTip: "Visit `https://yourdomain.com/.env.bak` — it should return `403 Blocked` and immediately appear in the Live Attack Feed above.",
  },
  nestjs: {
    filePath: "src/common/middleware/securesitepro-sensor.middleware.ts",
    steps: [
      "Create `securesitepro-sensor.middleware.ts` and paste the code below.",
      "Register it globally inside `AppModule` using `consumer.apply(SecureSiteProSensor).forRoutes('*')`.",
      "Replace `ssp_live_your_key` with your Developer API key and restart NestJS.",
    ],
    testTip: "Send a GET request to `https://yourapi.com/admin-backup.sql` — NestJS will return `403` and alert you instantly.",
  },
  express: {
    filePath: "server.js / app.ts (top of your Express middleware chain)",
    steps: [
      "Open your main Express entry file (`app.js` / `server.ts`).",
      "Paste the middleware BEFORE your routes (`app.use(...)`) so every incoming request is inspected first.",
      "Replace `ssp_live_your_key` with your Developer API key and restart your server.",
    ],
    testTip: "Test by opening `https://yourdomain.com/.env` — Express will block it with HTTP 403 and log the attacker IP.",
  },
  fastapi: {
    filePath: "main.py (right after `app = FastAPI()`)",
    steps: [
      "Install `httpx` (`pip install httpx`) if not already installed.",
      "Paste the `@app.middleware('http')` function into `main.py` right below `app = FastAPI()`.",
      "Replace `ssp_live_your_key` with your Developer API key and restart Uvicorn/Gunicorn.",
    ],
    testTip: "Open `https://yourapi.com/admin-backup.sql` — FastAPI will return HTTP 403 and notify SecureSitePro.",
  },
  django: {
    filePath: "middleware/securesitepro.py + settings.py",
    steps: [
      "Create `middleware/securesitepro.py` in your Django app and paste the class below.",
      "Open `settings.py` and add `'middleware.securesitepro.SecureSiteProMiddleware'` at the TOP of `MIDDLEWARE = [...]`.",
      "Replace `ssp_live_your_key` with your Developer API key and restart Django.",
    ],
    testTip: "Visit `https://yourdomain.com/.env.bak` — Django will respond `403 Forbidden` and trigger your live alert.",
  },
  wordpress: {
    filePath: "wp-content/mu-plugins/securesitepro-sensor.php",
    steps: [
      "Open your server via File Manager / SFTP and go to `wp-content/mu-plugins/` (create the folder if it does not exist).",
      "Create a file named `securesitepro-sensor.php` and paste the PHP code below.",
      "Replace `ssp_live_your_key` with your Developer API key — WordPress loads `mu-plugins` automatically!",
    ],
    testTip: "Visit `https://yourwpsite.com/admin-backup.sql` — WordPress will immediately block with 403 and alert you.",
  },
  nginx: {
    filePath: "/etc/nginx/sites-available/yourdomain.conf (inside server { ... })",
    steps: [
      "SSH into your server and open your site's Nginx config (`/etc/nginx/sites-available/yourdomain.conf`).",
      "Paste the `location` rule inside your `server { ... }` block.",
      "Run `sudo nginx -t && sudo systemctl reload nginx` to activate protection for ANY backend language.",
    ],
    testTip: "Run `curl -I https://yourdomain.com/.env` — Nginx will immediately return `403 Forbidden`.",
  },
};

export default function ThreatSensorPage() {
  const [events, setEvents] = useState<ThreatEvent[]>(INITIAL_EVENTS);
  const [blockedIps, setBlockedIps] = useState<string[]>(["185.220.101.4", "91.134.208.17"]);
  const [sdkTab, setSdkTab] = useState<"nextjs" | "nestjs" | "express" | "fastapi" | "django" | "wordpress" | "nginx">("nextjs");
  const [copied, setCopied] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const simulateAttack = async () => {
    setSimulating(true);
    const sample = {
      domain: "shop.apexcommerce.io",
      attackerIp: `194.26.135.${Math.floor(10 + Math.random() * 200)}`,
      path: "/.env.bak",
      payload: "Honeypot Canary Trap triggered by automated scanner",
      country: "Russia",
      userAgent: "Masscan / ReconBot",
    };

    const res = await apiRequest<{ event: ThreatEvent }>("/security/telemetry/ingest", {
      method: "POST",
      body: JSON.stringify(sample),
    });

    const newEv: ThreatEvent = res?.event || {
      id: `THR-${Math.floor(905 + Math.random() * 90)}`,
      ...sample,
      attackType: "HONEYPOT_TRAP",
      severity: "Critical",
      actionTaken: "Auto-Blocked & Owner Alerted",
      detectedAt: "Just now",
    };

    setEvents((prev) => [newEv, ...prev]);
    setBlockedIps((prev) => (prev.includes(newEv.attackerIp) ? prev : [newEv.attackerIp, ...prev]));
    setSimulating(false);
  };

  const blockIp = async (ip: string) => {
    await apiRequest("/security/telemetry/block-ip", {
      method: "POST",
      body: JSON.stringify({ ip, reason: "Blocked from Live Threat Sensor" }),
    });
    if (!blockedIps.includes(ip)) setBlockedIps([ip, ...blockedIps]);
  };

  const copySnippet = () => {
    navigator.clipboard?.writeText(SNIPPETS[sdkTab]);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
            <Radar className="h-5 w-5 text-red-500" /> Own WAF Threat Sensor & Honeypot Traps
          </h1>
          <p className="text-xs text-slate-500">
            Independent real-time hacker detection & IP auto-blocking — protects clients even without Cloudflare!
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 text-[11px] font-semibold text-emerald-500">
            <LivePulseDot color="emerald" /> Own Sensor Active
          </span>
          <button
            onClick={simulateAttack}
            disabled={simulating}
            className="animate-shimmer inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
          >
            <Zap className="h-3.5 w-3.5" /> {simulating ? "Alerting Owner..." : "Simulate Hacker Probe"}
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Blocked Attacks Today</p>
          <p className="mt-1 text-2xl font-extrabold text-red-500">{142 + events.length}</p>
          <p className="text-[11px] text-slate-400">SQLi, XSS, Recon & Honeypot hits</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Active Honeypot Traps</p>
          <p className="mt-1 text-2xl font-extrabold text-cyan-400">4 Canary Paths</p>
          <p className="text-[11px] text-emerald-500 font-mono">/admin-backup.sql · /.env.bak</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Auto-Blocked Attacker IPs</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-500">{blockedIps.length} IPs</p>
          <p className="text-[11px] text-slate-400">Synced to client edge sensors</p>
        </div>
      </div>

      {/* Live Attack Stream */}
      <div className="surface-card overflow-x-auto">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-red-500" /> Live Detected Intrusion & Honeypot Events
          </h2>
          <span className="text-[11px] text-slate-400">Instant Owner Alert: Telegram + Slack + Email</span>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Severity & Type</th>
              <th className="px-4 py-3">Attacker IP & Origin</th>
              <th className="px-4 py-3">Target & Path</th>
              <th className="px-4 py-3">Payload / Indicator</th>
              <th className="px-4 py-3 text-right">Defense</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {events.map((ev) => {
              const isBlocked = blockedIps.includes(ev.attackerIp);
              return (
                <tr key={ev.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3.5 space-y-1">
                    <SeverityBadge severity={ev.severity} />
                    <p className="font-mono text-[10px] text-slate-400">{ev.attackType}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-mono font-bold text-red-400">{ev.attackerIp}</p>
                    <p className="text-[11px] text-slate-400">{ev.country} · {ev.detectedAt}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold">{ev.domain}</p>
                    <p className="font-mono text-[11px] text-cyan-500">{ev.path}</p>
                  </td>
                  <td className="px-4 py-3.5 max-w-xs">
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-300 truncate">{ev.payload}</p>
                    <p className="text-[10px] text-slate-400">{ev.userAgent}</p>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {isBlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-500">
                        <ShieldCheck className="h-3.5 w-3.5" /> IP Blocked
                      </span>
                    ) : (
                      <button
                        onClick={() => blockIp(ev.attackerIp)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold text-red-500 hover:bg-red-600 hover:text-white"
                      >
                        <Ban className="h-3 w-3" /> Block IP
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 1-Line Own-Service Sensor SDK Generator (Works WITHOUT Cloudflare) */}
      <div className="surface-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Terminal className="h-4 w-4 text-cyan-500" /> Install SecureSitePro Own Sensor (No Cloudflare Needed)
            </h2>
            <p className="text-xs text-slate-500">
              Drop this lightweight middleware into any client website to detect SQLi, XSS, recon scans, and Honeypot hits in real time.
            </p>
          </div>
          <div className="flex flex-wrap rounded-xl border border-slate-200 dark:border-slate-800 p-1 text-xs font-semibold gap-0.5">
            {(
              [
                ["nextjs", "Next.js"],
                ["nestjs", "NestJS"],
                ["express", "Express"],
                ["fastapi", "Python FastAPI"],
                ["django", "Python Django"],
                ["wordpress", "WordPress / PHP"],
                ["nginx", "Nginx (Any Stack)"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setSdkTab(key)}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  sdkTab === key ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Per-Framework Installation Guideline */}
        <div className="rounded-xl border border-blue-500/25 bg-blue-500/5 p-4 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-blue-500 flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" /> Where to Paste This Code
            </span>
            <span className="rounded-lg bg-slate-900/90 px-2.5 py-1 font-mono text-[11px] text-cyan-400">
              {INSTALL_GUIDES[sdkTab].filePath}
            </span>
          </div>
          <ol className="space-y-1 list-decimal list-inside text-slate-600 dark:text-slate-300 leading-relaxed">
            {INSTALL_GUIDES[sdkTab].steps.map((st) => (
              <li key={st}>{st}</li>
            ))}
          </ol>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 pt-1">
            <strong>How to Verify Live:</strong> {INSTALL_GUIDES[sdkTab].testTip}
          </p>
        </div>

        <div className="relative rounded-xl bg-slate-950 border border-slate-800 p-4">
          <button
            onClick={copySnippet}
            className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-500"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied!" : "Copy Sensor Code"}
          </button>
          <pre className="font-mono text-[11px] text-cyan-400 overflow-x-auto leading-relaxed pt-2">
            {SNIPPETS[sdkTab]}
          </pre>
        </div>
      </div>
    </div>
  );
}
