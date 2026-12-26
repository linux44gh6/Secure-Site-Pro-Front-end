"use client";

import React, { useState } from "react";
import { AlertCircle, Bot, Loader2, Send, ShieldCheck, Sparkles } from "lucide-react";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";

interface ChatMsg {
  role: "user" | "assistant";
  text: string;
  evidence?: string;
  confidence?: number;
  actions?: string[];
}

const SUGGESTIONS = [
  "Why is my website showing a critical security issue?",
  "Show me websites with poor uptime.",
  "What should I fix first?",
  "Summarize this month's security incidents.",
];

export default function AiAssistantPage() {
  const { workspace } = useApp();
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: "AI Security Assistant is ready for live Gemini/OpenAI integration. Add GEMINI_API_KEY in secureSitePro-backend/.env to enable real-time security diagnostics backed by your PostgreSQL workspace data.",
      evidence: "Status: Read-Only Advisory Mode (Waiting for AI provider API key)",
      actions: [
        "Set GEMINI_API_KEY in secureSitePro-backend/.env and restart the backend.",
        "Ask questions below to test the live /api/v1/platform/ai/ask endpoint.",
      ],
    },
  ]);

  const ask = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || sending) return;
    setError(null);
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setSending(true);

    const liveRes = await backendApi.askAi(trimmed, workspace.id);
    setSending(false);

    if (!liveRes) {
      setError("Backend server (:4000) is offline or unreachable. Start the NestJS backend to query the AI endpoint.");
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        text: liveRes.answer,
        evidence: liveRes.evidence,
        confidence: liveRes.confidence > 0 ? liveRes.confidence : undefined,
        actions: liveRes.actions,
      },
    ]);
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-400" /> AI Security Assistant
          </h1>
          <p className="text-xs text-slate-500">
            Natural language security diagnostics connected directly to /api/v1/platform/ai/ask (zero fake fallback answers).
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-500">
          <ShieldCheck className="h-3.5 w-3.5" /> Read-Only Advisory Mode
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            disabled={sending}
            onClick={() => ask(s)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:border-cyan-500/50 hover:text-cyan-400 transition-colors disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="surface-card p-5 space-y-4 min-h-[380px] max-h-[520px] overflow-y-auto">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl p-4 text-xs space-y-3 ${
                m.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 dark:bg-[#081020] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
              }`}
            >
              {m.role === "assistant" && (
                <div className="flex items-center justify-between gap-2 text-[11px] text-cyan-500 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <Bot className="h-3.5 w-3.5" /> SecureSitePro AI
                  </span>
                  {typeof m.confidence === "number" && (
                    <span className="font-mono text-emerald-500">Confidence: {m.confidence}%</span>
                  )}
                </div>
              )}
              <p className="leading-relaxed">{m.text}</p>
              {m.evidence && (
                <div className="rounded-lg bg-slate-950 p-2.5 font-mono text-[11px] text-cyan-400">{m.evidence}</div>
              )}
              {m.actions && m.actions.length > 0 && (
                <div className="space-y-1 pt-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Next Steps</p>
                  <ul className="space-y-1 list-disc list-inside text-slate-600 dark:text-slate-300">
                    {m.actions.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about vulnerabilities, uptime, or workspace posture..."
          className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-4 py-3 text-xs outline-none focus:border-cyan-500"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-3 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} Ask AI
        </button>
      </form>
    </div>
  );
}
