"use client";

import React, { useEffect, useState } from "react";

export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 750,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let start: number | null = null;
    let rafId = 0;

    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);

  return (
    <span>
      {prefix}
      {decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString()}
      {suffix}
    </span>
  );
}

export function LivePulseDot({ color = "emerald" }: { color?: "emerald" | "cyan" | "amber" | "red" }) {
  const map = {
    emerald: { ping: "bg-emerald-400", dot: "bg-emerald-500" },
    cyan: { ping: "bg-cyan-400", dot: "bg-cyan-500" },
    amber: { ping: "bg-amber-400", dot: "bg-amber-500" },
    red: { ping: "bg-red-400", dot: "bg-red-500" },
  };
  return (
    <span className="relative flex h-2.5 w-2.5 shrink-0">
      <span className={`animate-radar-ping absolute inline-flex h-full w-full rounded-full ${map[color].ping}`} />
      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${map[color].dot}`} />
    </span>
  );
}
