"use client";

import React, { useState } from "react";
import { BookOpen, HelpCircle, LifeBuoy, MessageSquarePlus, Search } from "lucide-react";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badges";

const INITIAL_TICKETS = [
  { id: "SUP-894", subject: "Custom CNAME SSL provisioning for security.abcdigital.agency", priority: "High", status: "Investigating", updated: "24 mins ago" },
  { id: "SUP-889", subject: "WordPress File Integrity Agent setup on multisite", priority: "Medium", status: "Resolved", updated: "2 days ago" },
];

const DOCS = [
  { title: "Domain Ownership Verification (DNS TXT & HTML)", category: "Getting Started" },
  { title: "Configuring White-Label Custom Domains & SMTP", category: "Agency Guide" },
  { title: "Safe OWASP Scanning & Rate Limit Policies", category: "Security" },
  { title: "REST API & HMAC-SHA256 Webhook Verification", category: "Developers" },
];

export default function SupportCenterPage() {
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState("Medium");

  const createTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    setTickets([
      { id: `SUP-${Math.floor(895 + Math.random() * 90)}`, subject, priority, status: "Open", updated: "Just now" },
      ...tickets,
    ]);
    setSubject("");
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <LifeBuoy className="h-5 w-5 text-cyan-500" /> Help Center & Support Tickets
        </h1>
        <p className="text-xs text-slate-500">Knowledge base, documentation, FAQs, and priority agency support tickets.</p>
      </div>

      {/* Knowledge Base */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {DOCS.map((d) => (
          <div key={d.title} className="surface-card p-4 space-y-2 hover:border-blue-500/40 transition-colors cursor-pointer">
            <span className="text-[10px] font-bold uppercase text-cyan-500 flex items-center gap-1">
              <BookOpen className="h-3 w-3" /> {d.category}
            </span>
            <p className="text-xs font-bold leading-snug">{d.title}</p>
          </div>
        ))}
      </div>

      {/* Create Ticket */}
      <form onSubmit={createTicket} className="surface-card p-5 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <MessageSquarePlus className="h-4 w-4 text-blue-500" /> Open a Support Ticket
        </h2>
        <div className="flex flex-wrap gap-3">
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Describe your issue or question..."
            className="flex-1 min-w-[240px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs outline-none focus:border-blue-500"
            required
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#081020] px-3 py-2 text-xs outline-none"
          >
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
            <option value="Critical">Critical (SLA 15m)</option>
          </select>
          <button className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500">
            Submit Ticket
          </button>
        </div>
      </form>

      {/* Active Tickets */}
      <div className="surface-card divide-y divide-slate-200 dark:divide-slate-800">
        <div className="p-4 text-sm font-bold flex items-center gap-2"><HelpCircle className="h-4 w-4 text-blue-500" /> Your Support History</div>
        {tickets.map((t) => (
          <div key={t.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-blue-500">{t.id}</span>
                <SeverityBadge severity={t.priority} />
              </div>
              <p className="font-semibold">{t.subject}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-slate-400">{t.updated}</span>
              <StatusBadge status={t.status} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
