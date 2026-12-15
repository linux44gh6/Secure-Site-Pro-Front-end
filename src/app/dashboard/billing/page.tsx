"use client";

import React from "react";
import { Check, CreditCard, Download } from "lucide-react";
import { PLANS } from "@/lib/mock-data";
import { StatusBadge } from "@/components/ui/Badges";

const INVOICES = [
  { id: "INV-2026-12", date: "Dec 01, 2026", amount: "$49.00", status: "Paid" },
  { id: "INV-2026-11", date: "Nov 01, 2026", amount: "$49.00", status: "Paid" },
  { id: "INV-2026-10", date: "Oct 01, 2026", amount: "$49.00", status: "Paid" },
];

export default function BillingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Billing & Subscription</h1>
        <p className="text-xs text-slate-500">Manage workspace plan, entitlement usage, Stripe payment method, and PDF invoices.</p>
      </div>

      {/* Current Plan & Usage Meters */}
      <div className="surface-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-blue-500">
              Current Plan
            </span>
            <h2 className="mt-1 text-xl font-bold">Agency Plan — $49 / month</h2>
            <p className="text-xs text-slate-500">Renews automatically on Jan 01, 2027 · Visa ending in 4242</p>
          </div>
          <button className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs font-semibold hover:border-blue-500/40">
            <CreditCard className="h-3.5 w-3.5" /> Manage Payment Method
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Websites", used: 24, max: 50 },
            { label: "Team Members", used: 8, max: 15 },
            { label: "API Monitors", used: 18, max: 100 },
            { label: "AI Queries (mo)", used: 142, max: 500 },
          ].map((m) => {
            const pct = Math.round((m.used / m.max) * 100);
            return (
              <div key={m.label} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">{m.label}</span>
                  <span className="font-mono font-bold">{m.used} / {m.max}</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-blue-600" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Plan Upgrade Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.filter((p) => ["pro", "agency", "business"].includes(p.id)).map((plan) => (
          <div key={plan.id} className={`surface-card p-5 space-y-4 ${plan.id === "agency" ? "border-blue-500 ring-1 ring-blue-500/30" : ""}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold">{plan.name}</h3>
              <span className="text-lg font-extrabold">${plan.monthly}/mo</span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-500 dark:text-slate-300">
              {plan.features.slice(0, 4).map((f) => (
                <li key={f} className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-500" /> {f}</li>
              ))}
            </ul>
            <button
              className={`w-full rounded-xl py-2 text-xs font-semibold ${
                plan.id === "agency"
                  ? "bg-slate-200 dark:bg-slate-800 text-slate-500 cursor-default"
                  : "bg-blue-600 text-white hover:bg-blue-500"
              }`}
            >
              {plan.id === "agency" ? "Active Plan" : `Switch to ${plan.name}`}
            </button>
          </div>
        ))}
      </div>

      {/* Invoices */}
      <div className="surface-card overflow-x-auto">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-bold text-sm">Invoice History</div>
        <table className="w-full text-left text-xs">
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {INVOICES.map((inv) => (
              <tr key={inv.id}>
                <td className="px-4 py-3 font-mono font-semibold">{inv.id}</td>
                <td className="px-4 py-3 text-slate-500">{inv.date}</td>
                <td className="px-4 py-3 font-semibold">{inv.amount}</td>
                <td className="px-4 py-3"><StatusBadge status={inv.status} /></td>
                <td className="px-4 py-3 text-right">
                  <button className="inline-flex items-center gap-1 text-blue-500 font-semibold hover:underline">
                    <Download className="h-3.5 w-3.5" /> PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
