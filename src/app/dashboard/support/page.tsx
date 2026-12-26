"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, BookOpen, HelpCircle, LifeBuoy, Loader2, MessageSquarePlus, Trash2 } from "lucide-react";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";
import { SeverityBadge, StatusBadge } from "@/components/ui/Badges";

interface LiveTicket {
  id: string;
  subject: string;
  priority: string;
  status: string;
  createdAt: string;
}

const DOCS = [
  { title: "Domain Ownership Verification (DNS TXT & HTML)", category: "Getting Started" },
  { title: "Configuring White-Label Custom Domains", category: "Agency Guide" },
  { title: "Safe OWASP Scanning & SSRF Policies", category: "Security" },
  { title: "REST API & HMAC-SHA256 Webhook Verification", category: "Developers" },
];

export default function SupportCenterPage() {
  const { workspace } = useApp();
  const [tickets, setTickets] = useState<LiveTicket[]>([]);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [creating, setCreating] = useState(false);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getSupportTickets(workspace.id);
    if (!res.ok) {
      setError(res.error);
      setTickets([]);
    } else {
      setTickets(res.data.tickets || []);
      setSource(res.data.source || "");
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    setCreating(true);
    setError(null);
    const res = await backendApi.createSupportTicket(subject.trim(), priority, workspace.id);
    setCreating(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setTickets((prev) => [res.data.ticket, ...prev]);
    setSubject("");
  };

  const removeTicket = async (id: string) => {
    const res = await backendApi.deleteSupportTicket(id, workspace.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setTickets((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <LifeBuoy className="h-5 w-5 text-cyan-500" /> Help Center & Support Tickets
          </h1>
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
            {source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
          </span>
        </div>
        <p className="text-xs text-slate-500">Documentation and live PostgreSQL support tickets.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {DOCS.map((d) => (
          <div key={d.title} className="surface-card p-4 space-y-2">
            <span className="text-[10px] font-bold uppercase text-cyan-500 flex items-center gap-1">
              <BookOpen className="h-3 w-3" /> {d.category}
            </span>
            <p className="text-xs font-bold leading-snug">{d.title}</p>
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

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
            <option value="Critical">Critical</option>
          </select>
          <button
            disabled={creating}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
          >
            {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Submit Ticket
          </button>
        </div>
      </form>

      <div className="surface-card divide-y divide-slate-200 dark:divide-slate-800">
        <div className="p-4 text-sm font-bold flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-blue-500" /> Support History ({tickets.length})
        </div>
        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-blue-500" /> Loading tickets...
          </div>
        ) : tickets.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">No support tickets submitted yet.</div>
        ) : (
          tickets.map((t) => (
            <div key={t.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={t.priority} />
                  <span className="text-[11px] text-slate-400">{new Date(t.createdAt).toLocaleString()}</span>
                </div>
                <p className="font-semibold">{t.subject}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={t.status} />
                <button
                  onClick={() => removeTicket(t.id)}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-400 hover:border-red-500/50 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
