"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bot,
  Briefcase,
  Check,
  ChevronDown,
  CreditCard,
  Gauge,
  Globe,
  Lock,
  Moon,
  Shield,
  ShieldAlert,
  Sparkles,
  Sun,
  Webhook,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { AnimatedCyberGrid } from "@/components/ui/AnimatedCyberGrid";
import { GlobalTelemetryMap } from "@/components/ui/GlobalTelemetryMap";
import { ScrollReveal, SpotlightCard } from "@/components/ui/SpotlightCard";
import { useApp } from "@/components/providers/AppProvider";
import { backendApi } from "@/lib/api";
import { INTEGRATIONS, PLANS } from "@/lib/mock-data";

const MODULES = [
  {
    title: "Security Protection",
    desc: "Continuous risk scoring, HTTP security headers, malware indicators, DNS security, and file integrity monitoring.",
    icon: Shield,
    color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
  },
  {
    title: "Uptime Monitoring",
    desc: "Global multi-region HTTP/HTTPS checks with instant downtime detection, response time tracking, and public status pages.",
    icon: Activity,
    color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    title: "Performance & CWV",
    desc: "Track Core Web Vitals (LCP, INP, CLS), mobile vs desktop speed trends, resource bloat, and technical SEO health.",
    icon: Gauge,
    color: "text-cyan-500 bg-cyan-500/10 border-cyan-500/20",
  },
  {
    title: "Vulnerability Scanner",
    desc: "Authorized safe OWASP scanning for SQLi, XSS, CSRF, exposed files, weak TLS, and outdated software with fix guides.",
    icon: ShieldAlert,
    color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
  },
  {
    title: "API Monitoring",
    desc: "Monitor REST endpoints across methods, validate JSON schemas, track multi-region latency, and run scheduled test suites.",
    icon: Webhook,
    color: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
  },
  {
    title: "Agency & Multi-Client",
    desc: "Isolated multi-tenant workspaces, granular RBAC roles, white-label custom domains, and restricted client portals.",
    icon: Briefcase,
    color: "text-purple-500 bg-purple-500/10 border-purple-500/20",
  },
  {
    title: "Automated Reporting",
    desc: "Schedule branded white-label PDF & CSV executive reports for security, uptime, SSL, and monthly client summaries.",
    icon: BarChart3,
    color: "text-teal-500 bg-teal-500/10 border-teal-500/20",
  },
  {
    title: "AI Security Assistant",
    desc: "Natural language diagnostics with evidence-backed explanations, risk prioritization, and guided remediation plans.",
    icon: Bot,
    color: "text-sky-400 bg-sky-500/10 border-sky-500/20",
  },
];

const FAQS = [
  {
    q: "How does multi-tenant isolation work for agencies and enterprise teams?",
    a: "Every workspace has strict tenant isolation at the data, cache, API token, and background worker levels. Clients assigned to a restricted Client Portal only see their own websites and reports.",
  },
  {
    q: "Is the Vulnerability Scanner safe to run on production websites?",
    a: "Yes. SecureSitePro requires domain ownership verification (DNS TXT or HTML file) and explicit scan authorization. All scans enforce strict rate limits, non-destructive OWASP checks, and SSRF protection.",
  },
  {
    q: "Can agencies remove SecureSitePro branding and use a custom domain?",
    a: "Yes! On the Agency plan and above, you can host your client portal on your own domain (e.g., security.youragency.com) with custom logos, brand colors, branded emails, and white-label PDF reports.",
  },
  {
    q: "Does the AI Security Assistant automatically modify live websites?",
    a: "Never. The AI Security Assistant operates strictly in read-only advisory mode, providing evidence-backed explanations, confidence levels, and step-by-step action plans for your team to approve.",
  },
];

export default function HomePage() {
  const { theme, toggleTheme } = useApp();
  const [annual, setAnnual] = useState(true);
  const [activeTab, setActiveTab] = useState<"security" | "uptime" | "api" | "agency">("security");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [quickUrl, setQuickUrl] = useState("");
  const [probing, setProbing] = useState(false);
  const [probeResult, setProbeResult] = useState<{
    domain: string;
    isUp: boolean;
    statusCode: number;
    responseTimeMs: number;
    sslGrade: string;
    securityScore: number;
  } | null>(null);

  const [probeError, setProbeError] = useState<string | null>(null);

  const runQuickCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = quickUrl.trim();
    if (!raw || !raw.includes(".")) {
      setProbeResult(null);
      setProbeError("Invalid website URL. Please enter a valid domain like https://example.com.");
      return;
    }
    setProbing(true);
    setProbeResult(null);
    setProbeError(null);

    const res = await backendApi.probeUrl(raw);
    if (!res.ok) {
      setProbeError(res.error);
      setProbing(false);
      return;
    }

    setProbeResult({
      domain: res.data.domain,
      isUp: res.data.isUp,
      statusCode: res.data.statusCode,
      responseTimeMs: res.data.responseTimeMs,
      sslGrade: res.data.ssl?.grade || "F",
      securityScore: res.data.passiveSecurityScore ?? 0,
    });
    setProbing(false);
  };

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#060b18] text-slate-900 dark:text-slate-100">
      {/* Full-Homepage Animated 40px Cyber Grid */}
      <AnimatedCyberGrid />

      <div className="relative z-10">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#060b18]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-blue-500 transition-colors">Features</a>
            <a href="#preview" className="hover:text-blue-500 transition-colors">Platform</a>
            <a href="#integrations" className="hover:text-blue-500 transition-colors">Integrations</a>
            <a href="#pricing" className="hover:text-blue-500 transition-colors">Pricing</a>
            <Link href="/admin" className="hover:text-cyan-400 transition-colors">Admin Demo</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              href="/login"
              className="hidden sm:inline-flex rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 transition-all"
            >
              Launch App <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24">
        <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-[760px] rounded-full bg-blue-600/15 blur-3xl" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <div className="mx-auto max-w-3xl text-center animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-500 dark:text-cyan-400 mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              All-in-One Website Security, Uptime, Performance & Agency Platform
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              Protect Every Website.{" "}
              <span className="bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                Monitor Everything.
              </span>
            </h1>
            <p className="mt-6 text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              One powerful multi-tenant platform to secure, monitor, and manage all your websites, APIs, SSL certificates,
              Core Web Vitals, and agency clients — with AI-powered insights.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/dashboard"
                className="animate-shimmer inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition-all"
              >
                Open Live Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/portal"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0c1427] px-6 py-3.5 text-sm font-semibold hover:border-blue-500/50 transition-all"
              >
                Client Portal Demo
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0c1427] px-6 py-3.5 text-sm font-semibold hover:border-cyan-500/50 transition-all"
              >
                Super Admin Demo
              </Link>
            </div>

            {/* Instant Live Website Security & Uptime Quick Check */}
            <form
              onSubmit={runQuickCheck}
              className="mt-7 mx-auto max-w-xl flex flex-col sm:flex-row gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0c1427]/90 backdrop-blur-md p-2 shadow-xl"
            >
              <div className="flex flex-1 items-center gap-2 px-3">
                <Globe className="h-4 w-4 text-cyan-500 shrink-0" />
                <input
                  value={quickUrl}
                  onChange={(e) => setQuickUrl(e.target.value)}
                  placeholder="Enter any website URL to test live (e.g. https://example.com)"
                  className="w-full bg-transparent py-2 text-xs font-mono outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </div>
              <button
                type="submit"
                disabled={probing}
                className="shrink-0 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60"
              >
                {probing ? "Probing..." : "Instant Live Check"}
              </button>
            </form>

            {probeError && (
              <div className="mt-4 mx-auto max-w-xl animate-fade-up rounded-2xl border border-red-500/35 bg-red-500/10 backdrop-blur-md p-3.5 text-left text-xs text-red-400">
                <strong>Check Failed:</strong> {probeError}
              </div>
            )}

            {probeResult && (
              <div className="mt-4 mx-auto max-w-xl animate-fade-up rounded-2xl border border-emerald-500/30 bg-white/95 dark:bg-[#0c1427]/95 backdrop-blur-md p-4 text-left shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-cyan-500">{probeResult.domain}</span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-500">
                    {probeResult.isUp ? `Online · HTTP ${probeResult.statusCode}` : "Unreachable"}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-slate-100 dark:bg-slate-900/70 p-2">
                    <p className="text-[10px] text-slate-400">Latency</p>
                    <p className="font-mono font-bold text-blue-500">{probeResult.responseTimeMs} ms</p>
                  </div>
                  <div className="rounded-lg bg-slate-100 dark:bg-slate-900/70 p-2">
                    <p className="text-[10px] text-slate-400">SSL Grade</p>
                    <p className="font-mono font-bold text-emerald-500">{probeResult.sslGrade}</p>
                  </div>
                  <div className="rounded-lg bg-slate-100 dark:bg-slate-900/70 p-2">
                    <p className="text-[10px] text-slate-400">Security Score</p>
                    <p className="font-mono font-bold text-cyan-400">{probeResult.securityScore}/100</p>
                  </div>
                </div>
              </div>
            )}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-500" /> Free plan forever</span>
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-500" /> Multi-tenant workspaces</span>
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-500" /> White-label ready</span>
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-500" /> Safe OWASP scanning</span>
            </div>
          </div>

          {/* Interactive Live Dashboard Preview */}
          <div id="preview" className="mt-16 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] shadow-2xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-500/80" />
                <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                <span className="ml-2 font-mono text-xs text-slate-400">app.securesitepro.io/dashboard</span>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 p-1 text-xs font-medium">
                {(["security", "uptime", "api", "agency"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-md px-3 py-1 capitalize transition-colors ${
                      activeTab === tab
                        ? "bg-blue-600 text-white"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {tab === "api" ? "API Health" : tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 grid gap-5 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0a1122] p-4">
                <p className="text-xs text-slate-500">Global Uptime (30d)</p>
                <p className="mt-1 text-2xl font-bold text-emerald-500">99.98%</p>
                <p className="mt-1 text-[11px] text-slate-400">6 regions · 148ms avg latency</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0a1122] p-4">
                <p className="text-xs text-slate-500">Security Risk Score</p>
                <p className="mt-1 text-2xl font-bold text-blue-500">92 / 100</p>
                <p className="mt-1 text-[11px] text-slate-400">2 critical findings queued</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0a1122] p-4">
                <p className="text-xs text-slate-500">Core Web Vitals</p>
                <p className="mt-1 text-2xl font-bold text-cyan-400">1.4s LCP</p>
                <p className="mt-1 text-[11px] text-slate-400">INP 85ms · CLS 0.03</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0a1122] p-4">
                <p className="text-xs text-slate-500">Active Workspaces</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">24 Websites</p>
                <p className="mt-1 text-[11px] text-slate-400">12 Agency Clients · White-label</p>
              </div>

              <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-cyan-500">
                    {activeTab === "security" && "Security Center & OWASP Scanner"}
                    {activeTab === "uptime" && "Multi-Region Uptime & SSL Engine"}
                    {activeTab === "api" && "REST API Monitoring & Schema Validation"}
                    {activeTab === "agency" && "Multi-Tenant Agency & White-Label Portal"}
                  </span>
                  <h3 className="mt-1 text-lg font-bold">
                    {activeTab === "security" && "Detect exposed .env files, XSS, weak TLS, and file drift in real time."}
                    {activeTab === "uptime" && "Sub-minute global probes across US, Europe, and Asia with instant Slack alerts."}
                    {activeTab === "api" && "Validate JSON payloads, auth tokens, and multi-region endpoint latency."}
                    {activeTab === "agency" && "Give every client their own branded dashboard at security.youragency.com."}
                  </h3>
                </div>
                <Link
                  href={
                    activeTab === "security"
                      ? "/dashboard/security"
                      : activeTab === "uptime"
                      ? "/dashboard/uptime"
                      : activeTab === "api"
                      ? "/dashboard/api-monitoring"
                      : "/dashboard/white-label"
                  }
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Explore Module <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Live Global Telemetry Radar on Homepage */}
          <div className="mt-8">
            <GlobalTelemetryMap />
          </div>
        </div>
      </section>

      {/* Trusted By */}
      <section className="border-y border-slate-200 dark:border-slate-800/80 py-10 bg-white/50 dark:bg-[#081020]/50">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Trusted by agencies, SaaS teams & e-commerce brands worldwide
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-4 text-sm font-bold tracking-tight text-slate-400 dark:text-slate-500">
            <span>APEX COMMERCE</span>
            <span>FINPULSE CLOUD</span>
            <span>NOVA HEALTH</span>
            <span>ORBIT LOGISTICS</span>
            <span>CLOUDCRAFT LABS</span>
            <span>LUMINA DIGITAL</span>
          </div>
        </div>
      </section>

      {/* 8 Core Modules */}
      <section id="features" className="py-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-500">Complete Platform Scope</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
            Eight integrated pillars. Zero tool sprawl.
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Replace separate uptime monitors, vulnerability scanners, speed trackers, and client reporting tools with one unified SaaS platform.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <ScrollReveal key={mod.title} delay={idx * 55}>
                <SpotlightCard className="p-6 h-full">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${mod.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">{mod.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{mod.desc}</p>
                </SpotlightCard>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* Integrations Smooth Infinite Marquee */}
      <section id="integrations" className="py-16 border-y border-slate-200 dark:border-slate-800/80 bg-white/40 dark:bg-[#081020]/60 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-500">Ecosystem & Marketplace</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold">Connects with your entire stack</h2>
        </div>
        <div className="mt-8 relative">
          <div className="animate-marquee flex gap-3 px-4">
            {[...INTEGRATIONS, ...INTEGRATIONS].map((item, idx) => (
              <span
                key={`${item.id}-${idx}`}
                className="shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0c1427]/90 px-5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 hover:text-cyan-400 transition-colors"
              >
                {item.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-500">Transparent Pricing</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold">Plans that scale from solo site to enterprise</h2>
          <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] p-1">
            <button
              onClick={() => setAnnual(false)}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${!annual ? "bg-blue-600 text-white" : "text-slate-500"}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${annual ? "bg-blue-600 text-white" : "text-slate-500"}`}
            >
              Annual <span className="ml-1 text-[10px] text-emerald-300">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PLANS.map((plan, idx) => (
            <ScrollReveal key={plan.id} delay={idx * 60}>
              <SpotlightCard
                className={`p-6 h-full flex flex-col justify-between ${
                  plan.popular ? "border-blue-500 ring-1 ring-blue-500/40 relative" : ""
                }`}
              >
              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold">{plan.name}</h3>
                    <p className="text-xs text-slate-500">{plan.target}</p>
                  </div>
                  {plan.popular && (
                    <span className="rounded-full bg-blue-600/15 border border-blue-500/30 px-2.5 py-0.5 text-[10px] font-bold text-blue-400">
                      MOST POPULAR
                    </span>
                  )}
                </div>
                <div className="mt-5 flex items-baseline gap-1">
                  {plan.monthly === null ? (
                    <span className="text-3xl font-extrabold">Custom</span>
                  ) : (
                    <>
                      <span className="text-3xl font-extrabold">${annual ? plan.annual : plan.monthly}</span>
                      <span className="text-xs text-slate-500">/ month</span>
                    </>
                  )}
                </div>
                <ul className="mt-6 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/register"
                className={`mt-6 block w-full rounded-xl py-2.5 text-center text-xs font-semibold transition-colors ${
                  plan.popular
                    ? "bg-blue-600 text-white hover:bg-blue-500"
                    : "border border-slate-300 dark:border-slate-700 hover:border-blue-500/50"
                }`}
              >
                {plan.monthly === null ? "Contact Sales" : plan.monthly === 0 ? "Start Free" : `Choose ${plan.name}`}
              </Link>
              </SpotlightCard>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 mx-auto max-w-3xl px-4">
        <h2 className="text-center text-2xl sm:text-3xl font-bold">Frequently Asked Questions</h2>
        <div className="mt-8 space-y-3">
          {FAQS.map((item, idx) => (
            <div key={item.q} className="surface-card overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold"
              >
                <span>{item.q}</span>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${openFaq === idx ? "rotate-180" : ""}`} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{item.a}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 px-4">
        <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 p-10 text-center text-white shadow-2xl">
          <h2 className="text-3xl font-extrabold">Monitor. Protect. Manage. Grow.</h2>
          <p className="mt-3 text-sm text-blue-100 max-w-xl mx-auto">
            Start securing and monitoring your websites, APIs, and agency clients in under 2 minutes.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-blue-700 hover:bg-blue-50"
            >
              Launch Customer Dashboard
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20"
            >
              Create Free Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-12 px-4">
        <div className="mx-auto max-w-7xl grid gap-8 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div>
            <BrandLogo />
            <p className="mt-3 text-slate-500 leading-relaxed">
              One platform. Every website. Complete visibility and protection for website owners, agencies, and enterprises.
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-slate-900 dark:text-white">Product</p>
            <div className="flex flex-col gap-1.5 text-slate-500">
              <Link href="/dashboard/security" className="hover:text-blue-500">Website Security</Link>
              <Link href="/dashboard/vulnerabilities" className="hover:text-blue-500">Vulnerability Scanner</Link>
              <Link href="/dashboard/uptime" className="hover:text-blue-500">Uptime Monitoring</Link>
              <Link href="/dashboard/performance" className="hover:text-blue-500">Performance & CWV</Link>
              <Link href="/dashboard/api-monitoring" className="hover:text-blue-500">API Monitoring</Link>
            </div>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-slate-900 dark:text-white">Portals & Demos</p>
            <div className="flex flex-col gap-1.5 text-slate-500">
              <Link href="/dashboard" className="hover:text-blue-500">Customer Application</Link>
              <Link href="/portal" className="hover:text-blue-500">White-Label Client Portal</Link>
              <Link href="/admin" className="hover:text-blue-500">Super Admin Control Center</Link>
              <Link href="/status" className="hover:text-blue-500">Public Status Page</Link>
            </div>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-slate-900 dark:text-white">Trust & Legal</p>
            <div className="flex flex-col gap-1.5 text-slate-500">
              <span>Terms & Conditions</span>
              <span>Privacy Policy (GDPR Ready)</span>
              <span>Security & Responsible Scanning Policy</span>
              <span>Cookie Policy</span>
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-7xl mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap justify-between text-xs text-slate-500">
          <span>© {new Date().getFullYear()} SecureSitePro. All rights reserved.</span>
          <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-emerald-500" /> Strict Multi-Tenant Isolation</span>
        </div>
      </footer>
      </div>
    </div>
  );
}
