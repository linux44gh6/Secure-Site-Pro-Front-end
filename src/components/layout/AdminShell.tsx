"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { backendApi } from "@/lib/api";
import {
  Activity,
  AlertOctagon,
  ArrowLeft,
  Building2,
  CreditCard,
  FileSearch,
  Globe,
  Headphones,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  Server,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useApp } from "@/components/providers/AppProvider";
import { cn } from "@/lib/utils";

const ADMIN_GROUPS = [
  {
    label: "PLATFORM",
    items: [
      { name: "Admin Overview", href: "/admin", icon: LayoutDashboard },
      { name: "Users Management", href: "/admin/users", icon: Users },
      { name: "Organizations", href: "/admin/organizations", icon: Building2 },
      { name: "Subscriptions & Revenue", href: "/admin/billing", icon: CreditCard },
    ],
  },
  {
    label: "OPERATIONS",
    items: [
      { name: "Monitoring Infrastructure", href: "/admin/infrastructure", icon: Server },
      { name: "Global Incidents", href: "/admin/incidents", icon: AlertOctagon },
    ],
  },
  {
    label: "BUSINESS",
    items: [
      { name: "Plans & Features", href: "/admin/plans", icon: Layers },
      { name: "Support Tickets", href: "/admin/support", icon: Headphones },
      { name: "Audit Logs", href: "/admin/audit-logs", icon: FileSearch },
      { name: "Platform Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    backendApi.getHealth().then((res) => setApiOnline(res.ok));
  }, []);

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4">
        <BrandLogo name="SecureSitePro" subtitle="Super Admin" accentColor="#06b6d4" />
        <button onClick={() => setMobileOpen(false)} className="lg:hidden p-1.5 text-slate-400">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {ADMIN_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {group.label}
            </p>
            <nav className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                      active
                        ? "bg-cyan-600 text-white shadow-sm shadow-cyan-600/25"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-200 dark:border-slate-800 p-3">
        <Link
          href="/dashboard"
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-blue-500/40 hover:text-blue-500"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Customer App
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-[#050914]">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#081020] sticky top-0 h-screen">
        {navContent}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 bg-white dark:bg-[#081020] h-full">{navContent}</aside>
        </div>
      )}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#081020]/85 backdrop-blur-md px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 text-slate-500">
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-500">
              <ShieldCheck className="h-3.5 w-3.5" /> Platform Super Admin — Audit Logging Active
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-medium ${
                apiOnline === null ? "text-slate-400" : apiOnline ? "text-emerald-500" : "text-red-400"
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              {apiOnline === null ? "Checking API..." : apiOnline ? "Backend API Online" : "Backend API Offline"}
            </span>
            <button
              onClick={toggleTheme}
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-500"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
