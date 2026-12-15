"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, SearchCheck } from "lucide-react";
import { WEBSITES } from "@/lib/mock-data";

const SEO_CHECKS = [
  { name: "Meta Title & Length Optimization", status: "Passed", detail: "100% pages have unique 50–60 char titles" },
  { name: "Meta Description Coverage", status: "Warning", detail: "4 blog posts missing meta descriptions" },
  { name: "Heading Structure (H1–H3 Hierarchy)", status: "Passed", detail: "Single H1 per page verified" },
  { name: "Broken Link & 404 Detection", status: "Warning", detail: "3 broken outbound links detected" },
  { name: "XML Sitemap & Robots.txt Validation", status: "Passed", detail: "Valid XML sitemap & crawl rules" },
  { name: "Canonical URL & Duplicate Content", status: "Passed", detail: "Self-referencing canonicals active" },
  { name: "Search Engine Indexability", status: "Passed", detail: "No accidental noindex directives" },
  { name: "Structured Data (JSON-LD Schema)", status: "Passed", detail: "Organization, Product & FAQ schema valid" },
  { name: "Image Alt Text Accessibility", status: "Warning", detail: "7 images missing descriptive alt attributes" },
];

export default function SeoMonitoringPage() {
  const [domain, setDomain] = useState(WEBSITES[0].domain);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <SearchCheck className="h-5 w-5 text-emerald-500" /> Technical SEO Monitoring & Audit
          </h1>
          <p className="text-xs text-slate-500">
            Automated technical SEO audits covering metadata, headings, broken links, canonicals, structured data, and indexability.
          </p>
        </div>
        <select
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3 py-2 text-xs font-mono outline-none"
        >
          {WEBSITES.map((w) => (
            <option key={w.id} value={w.domain}>{w.domain}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Overall SEO Score ({domain})</p>
          <p className="mt-1 text-3xl font-extrabold text-emerald-500">91 / 100</p>
          <p className="text-[11px] text-slate-400 mt-1">+4 pts since last crawl</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Crawled & Indexed Pages</p>
          <p className="mt-1 text-3xl font-extrabold text-blue-500">1,284</p>
          <p className="text-[11px] text-emerald-500 mt-1">99.8% indexable</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Open SEO Issues</p>
          <p className="mt-1 text-3xl font-extrabold text-amber-500">14</p>
          <p className="text-[11px] text-slate-400 mt-1">3 Broken Links · 4 Meta · 7 Alt</p>
        </div>
      </div>

      <div className="surface-card p-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {SEO_CHECKS.map((chk) => (
          <div key={chk.name} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs">
            <div className="flex items-start justify-between gap-2">
              <p className="font-bold">{chk.name}</p>
              {chk.status === "Passed" ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
              )}
            </div>
            <p className="text-[11px] text-slate-400">{chk.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
