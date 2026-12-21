"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  Bot,
  Briefcase,
  Building2,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Code2,
  CreditCard,
  ExternalLink,
  EyeOff,
  FileDiff,
  FileSearch,
  FileWarning,
  Gauge,
  GitPullRequest,
  Globe,
  Globe2,
  HardDrive,
  HelpCircle,
  LayoutDashboard,
  Lock,
  Menu,
  Moon,
  Palette,
  Plug,
  Radar,
  Radio,
  Search,
  SearchCheck,
  Settings,
  Shield,
  ShieldAlert,
  Sun,
  Trophy,
  UserCheck,
  Users,
  Webhook,
  Workflow,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useApp } from "@/components/providers/AppProvider";
import { cn } from "@/lib/utils";
import { INCIDENTS, WEBSITES } from "@/lib/mock-data";

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  highlight?: boolean;
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "MAIN",
    items: [
      { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { name: "Websites", href: "/dashboard/websites", icon: Globe, badge: "6" },
      { name: "Security Center", href: "/dashboard/security", icon: Shield },
      { name: "Threat Sensor & WAF", href: "/dashboard/threat-sensor", icon: Radar, badge: "Live" },
      { name: "Vulnerability Scanner", href: "/dashboard/vulnerabilities", icon: ShieldAlert, badge: "2" },
      { name: "Malware & FIM", href: "/dashboard/malware", icon: FileWarning },
      { name: "Change Detection", href: "/dashboard/change-detection", icon: FileDiff },
      { name: "Blacklist & Reputation", href: "/dashboard/reputation", icon: Globe2 },
      { name: "Uptime Monitoring", href: "/dashboard/uptime", icon: Activity },
      { name: "SSL & Domain DNS", href: "/dashboard/ssl-dns", icon: Lock },
      { name: "Performance", href: "/dashboard/performance", icon: Gauge },
      { name: "SEO Monitoring", href: "/dashboard/seo", icon: SearchCheck },
      { name: "API Monitoring", href: "/dashboard/api-monitoring", icon: Webhook },
    ],
  },
  {
    label: "OPERATIONS",
    items: [
      { name: "Alerts & Incidents", href: "/dashboard/incidents", icon: AlertTriangle, badge: "3" },
      { name: "Backups & Recovery", href: "/dashboard/backups", icon: HardDrive },
      { name: "Reports & Analytics", href: "/dashboard/reports", icon: BarChart3 },
      { name: "Scheduled Tasks", href: "/dashboard/tasks", icon: CalendarClock },
      { name: "Clients", href: "/dashboard/clients", icon: Briefcase },
      { name: "Team Members", href: "/dashboard/team", icon: Users },
    ],
  },
  {
    label: "NEXT-GEN",
    items: [
      { name: "AI Auto-Fix PRs", href: "/dashboard/auto-fix", icon: GitPullRequest, badge: "PR" },
      { name: "Dark Web Monitor", href: "/dashboard/dark-web", icon: EyeOff, badge: "2" },
      { name: "Compliance Hub", href: "/dashboard/compliance", icon: ClipboardCheck },
      { name: "Synthetic Journeys", href: "/dashboard/synthetics", icon: Workflow },
      { name: "Trust Badge Studio", href: "/dashboard/trust-badge", icon: Award },
      { name: "Competitor Benchmark", href: "/dashboard/benchmark", icon: Trophy },
    ],
  },
  {
    label: "BUSINESS",
    items: [
      { name: "Organizations", href: "/dashboard/organization", icon: Building2 },
      { name: "White Label", href: "/dashboard/white-label", icon: Palette },
      { name: "Status Pages", href: "/dashboard/status-pages", icon: Radio },
      { name: "Integrations", href: "/dashboard/integrations", icon: Plug },
      { name: "Developer API", href: "/dashboard/developer", icon: Code2 },
      { name: "AI Assistant", href: "/dashboard/ai-assistant", icon: Bot, highlight: true },
      { name: "Audit & Compliance", href: "/dashboard/audit-logs", icon: FileSearch },
      { name: "Billing & Subscription", href: "/dashboard/billing", icon: CreditCard },
      { name: "Settings", href: "/dashboard/settings", icon: Settings },
      { name: "Help & Support", href: "/dashboard/support", icon: HelpCircle },
    ],
  },
];

export function CustomerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme, workspace, setWorkspace, workspaces } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [wsOpen, setWsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setCmdOpen(false);
        setWsOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const allNavItems = NAV_GROUPS.flatMap((g) => g.items);
  const filteredNav = allNavItems.filter((i) => i.name.toLowerCase().includes(cmdQuery.toLowerCase()));
  const filteredSites = WEBSITES.filter(
    (w) =>
      w.name.toLowerCase().includes(cmdQuery.toLowerCase()) ||
      w.domain.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800/80 px-4">
        <Link href="/" className="flex items-center">
          <BrandLogo compact={collapsed && !isMobile} subtitle={collapsed && !isMobile ? undefined : "Customer App"} />
        </Link>
        {isMobile ? (
          <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {group.label}
              </p>
            )}
            <nav className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed && !isMobile ? item.name : undefined}
                    className={cn(
                      "group flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                      active
                        ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25"
                        : item.highlight
                        ? "text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/10"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white"
                    )}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className={cn("h-4 w-4 shrink-0", active ? "text-white" : "")} />
                      {(!collapsed || isMobile) && <span className="truncate">{item.name}</span>}
                    </span>
                    {(!collapsed || isMobile) && item.badge && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                          active
                            ? "bg-white/20 text-white"
                            : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Quick Interface Switcher Footer */}
      {(!collapsed || isMobile) && (
        <div className="border-t border-slate-200 dark:border-slate-800/80 p-3 space-y-1.5">
          <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Platform Views</p>
          <div className="grid grid-cols-2 gap-1.5">
            <Link
              href="/portal"
              className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-blue-500/50 hover:text-blue-500"
            >
              <UserCheck className="h-3.5 w-3.5" /> Client Portal
            </Link>
            <Link
              href="/admin"
              className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-cyan-500/50 hover:text-cyan-400"
            >
              <Shield className="h-3.5 w-3.5" /> Super Admin
            </Link>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-[#060b18]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col shrink-0 border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0a1122] transition-all duration-200 sticky top-0 h-screen",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-[#0a1122] h-full shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800/80 bg-white/85 dark:bg-[#0a1122]/85 backdrop-blur-md px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Workspace Switcher */}
            <div className="relative">
              <button
                onClick={() => {
                  setWsOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0f172a] px-3 py-1.5 text-left hover:border-blue-500/40 transition-colors"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600/15 text-blue-500">
                  <Building2 className="h-3.5 w-3.5" />
                </div>
                <div className="hidden sm:block leading-tight">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{workspace.name}</p>
                  <p className="text-[10px] text-slate-500">{workspace.plan}</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {wsOpen && (
                <div className="absolute left-0 mt-2 w-72 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] p-2 shadow-xl z-50">
                  <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Switch Tenant Workspace
                  </p>
                  {workspaces.map((ws) => (
                    <button
                      key={ws.id}
                      onClick={() => {
                        setWorkspace(ws);
                        setWsOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800/70"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">{ws.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {ws.type} · {ws.websitesCount} sites · {ws.clientsCount} clients
                        </p>
                      </div>
                      {workspace.id === ws.id && <Check className="h-4 w-4 text-blue-500" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Global Search / Command Palette Trigger */}
            <button
              onClick={() => setCmdOpen(true)}
              className="hidden md:flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0f172a] px-3 py-1.5 text-xs text-slate-500 hover:border-blue-500/40 w-64 justify-between"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" /> Search websites, findings...
              </span>
              <kbd className="rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/ai-assistant"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:opacity-95"
            >
              <Bot className="h-3.5 w-3.5" /> Ask AI
            </Link>

            <button
              onClick={toggleTheme}
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white"
              title="Toggle light/dark mode"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setWsOpen(false);
                }}
                className="relative rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] p-3 shadow-xl z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-semibold">Recent Alerts</span>
                    <Link href="/dashboard/incidents" onClick={() => setNotifOpen(false)} className="text-[11px] text-blue-500 hover:underline">
                      View all
                    </Link>
                  </div>
                  <div className="mt-2 space-y-2">
                    {INCIDENTS.slice(0, 3).map((inc) => (
                      <div key={inc.id} className="rounded-lg bg-slate-50 dark:bg-slate-900/60 p-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900 dark:text-white">{inc.website}</span>
                          <span className="text-[10px] text-slate-400">{inc.duration}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{inc.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/dashboard/settings"
              className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 pl-1.5 pr-2.5 py-1 hover:border-blue-500/40"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 text-xs font-bold text-white">
                MH
              </div>
              <span className="hidden xl:block text-xs font-medium text-slate-700 dark:text-slate-200">Milon H.</span>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>

      {/* Command Palette Modal */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-xs pt-24 px-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] shadow-2xl overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800 px-4 py-3">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to module, website, or action..."
                className="flex-1 bg-transparent text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
              />
              <button onClick={() => setCmdOpen(false)} className="text-xs text-slate-400 hover:text-white">
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-3">
              <div>
                <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Modules</p>
                {filteredNav.slice(0, 6).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      onClick={() => {
                        router.push(item.href);
                        setCmdOpen(false);
                        setCmdQuery("");
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white"
                    >
                      <Icon className="h-4 w-4" />
                      {item.name}
                    </button>
                  );
                })}
              </div>
              {filteredSites.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Websites</p>
                  {filteredSites.map((site) => (
                    <button
                      key={site.id}
                      onClick={() => {
                        router.push(`/dashboard/websites/${site.id}`);
                        setCmdOpen(false);
                        setCmdQuery("");
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs hover:bg-blue-600 hover:text-white"
                    >
                      <span className="font-medium">{site.name}</span>
                      <span className="font-mono text-[11px] opacity-70">{site.domain}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
