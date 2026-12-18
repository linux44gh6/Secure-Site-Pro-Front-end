"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Play, Workflow } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badges";

const JOURNEYS = [
  {
    id: "syn-1",
    name: "Apex Store — Full E-Commerce Checkout Flow",
    domain: "shop.apexcommerce.io",
    interval: "Every 10 min",
    region: "US-East + EU-West",
    steps: [
      { label: "1. Load Homepage & Verify Hero CTA", ms: 420 },
      { label: "2. Search Product & Click Add to Cart", ms: 310 },
      { label: "3. Open Cart Drawer & Verify Subtotal", ms: 260 },
      { label: "4. Proceed to Stripe Checkout Session", ms: 580 },
    ],
  },
  {
    id: "syn-2",
    name: "FinPulse — OAuth Login & Dashboard Hydration",
    domain: "app.finpulse.com",
    interval: "Every 15 min",
    region: "EU-Central",
    steps: [
      { label: "1. Navigate to /login & Submit Demo Auth", ms: 380 },
      { label: "2. Verify JWT Cookie & Redirect to /dashboard", ms: 490 },
      { label: "3. Assert Portfolio API Returns HTTP 200", ms: 610 },
    ],
  },
];

export default function SyntheticsPage() {
  const [selectedId, setSelectedId] = useState(JOURNEYS[0].id);
  const [running, setRunning] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<number>(4);

  const journey = JOURNEYS.find((j) => j.id === selectedId) || JOURNEYS[0];

  const runJourney = () => {
    setRunning(true);
    setCompletedSteps(0);
    journey.steps.forEach((_, idx) => {
      setTimeout(() => {
        setCompletedSteps(idx + 1);
        if (idx === journey.steps.length - 1) setRunning(false);
      }, (idx + 1) * 450);
    });
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Workflow className="h-5 w-5 text-cyan-500" /> Synthetic User-Flow Monitoring
          </h1>
          <p className="text-xs text-slate-500">
            Automated headless browser bots continuously verifying critical Login, Signup, and Checkout user journeys.
          </p>
        </div>
        <button
          onClick={runJourney}
          disabled={running}
          className="animate-shimmer inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
        >
          <Play className="h-3.5 w-3.5" /> {running ? "Running Browser Bot..." : "Run Live Journey Now"}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-3">
          {JOURNEYS.map((j) => (
            <button
              key={j.id}
              onClick={() => {
                setSelectedId(j.id);
                setCompletedSteps(j.steps.length);
              }}
              className={`w-full text-left surface-card p-4 space-y-2 transition-all ${
                selectedId === j.id ? "border-blue-500 ring-1 ring-blue-500/40" : "hover:border-blue-500/30"
              }`}
            >
              <div className="flex items-center justify-between">
                <StatusBadge status="Operational" />
                <span className="text-[11px] text-slate-400">{j.interval}</span>
              </div>
              <p className="text-xs font-bold">{j.name}</p>
              <p className="font-mono text-[11px] text-cyan-500">{j.domain} · {j.region}</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-3 surface-card p-5 space-y-4">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold">{journey.name}</h2>
              <p className="text-xs text-slate-500 font-mono">{journey.domain}</p>
            </div>
            <span className="font-mono text-xs text-emerald-500 font-bold">
              Total: {journey.steps.reduce((a, b) => a + b.ms, 0)} ms
            </span>
          </div>

          <div className="space-y-3">
            {journey.steps.map((st, idx) => {
              const done = idx < completedSteps;
              return (
                <div
                  key={st.label}
                  className={`flex items-center justify-between rounded-xl border p-3.5 text-xs transition-all ${
                    done
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : "border-slate-200 dark:border-slate-800 opacity-50"
                  }`}
                >
                  <span className="flex items-center gap-2.5 font-medium">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Clock className="h-4 w-4 text-slate-400 animate-pulse" />
                    )}
                    {st.label}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">{done ? `${st.ms} ms` : "Pending..."}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
