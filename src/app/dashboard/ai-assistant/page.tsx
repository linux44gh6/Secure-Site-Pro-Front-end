"use client";

import React, { useState } from "react";
import { Bot, Send, ShieldCheck, Sparkles } from "lucide-react";
import { backendApi } from "@/lib/api";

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
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: "Hello! I am your SecureSitePro AI Security Assistant. I analyze your verified websites, vulnerability scans, uptime telemetry, and performance metrics to give evidence-backed recommendations.",
      confidence: 99,
      actions: [
        "Priority 1: Block public access to /.env on portal.orbitlogistics.net & rotate DB credentials.",
        "Priority 2: Renew expired SSL certificate on portal.orbitlogistics.net (expired 2 days ago).",
        "Priority 3: Sanitize search query parameter `q` on app.finpulse.com to fix reflected XSS.",
      ],
    },
  ]);

  const ask = async (question: string) => {
    if (!question.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");

    const liveRes = await backendApi.askAi(question);
    if (liveRes) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: liveRes.answer,
          evidence: liveRes.evidence,
          confidence: liveRes.confidence,
          actions: liveRes.actions,
        },
      ]);
      return;
    }

    const q = question.toLowerCase();
    let reply: ChatMsg;

    if (q.includes("uptime")) {
      reply = {
        role: "assistant",
        text: "Two websites in ABC Digital Agency fell below your 99.9% SLA threshold over the last 7 days: portal.orbitlogistics.net (97.4% uptime, currently Offline with HTTP 503) and app.finpulse.com (99.12% uptime with 642ms latency spikes in EU-West).",
        evidence: "Telemetry Source: 6 global uptime workers · 142,890 checks · INC-409 & INC-408",
        confidence: 98,
        actions: [
          "Inspect upstream origin health on portal.orbitlogistics.net.",
          "Enable edge caching / failover routing for app.finpulse.com in EU-West.",
        ],
      };
    } else if (q.includes("critical") || q.includes("fix first")) {
      reply = {
        role: "assistant",
        text: "Your highest-risk issue is FND-1042 on portal.orbitlogistics.net: a publicly accessible /.env file returning HTTP 200 OK. This exposes environment secrets and should be remediated before all other findings.",
        evidence: "GET https://portal.orbitlogistics.net/.env → HTTP/2 200 OK (1,428 bytes, matched DB_PASSWORD=***)",
        confidence: 99,
        actions: [
          "Add `location ~ /\\. { deny all; }` in Nginx or equivalent web server rule.",
          "Rotate all exposed database and API secrets immediately.",
          "Re-run an authorized OWASP scan to verify HTTP 403/404 response.",
        ],
      };
    } else {
      reply = {
        role: "assistant",
        text: "This month your workspace recorded 4 incidents (1 resolved, 3 active) and 6 security findings across 6 monitored websites. Overall uptime stands at 99.64% with an average security score of 82/100.",
        evidence: "Aggregated from Security Center (6 findings), Incidents (INC-405 to INC-409), and Core Web Vitals.",
        confidence: 95,
        actions: [
          "Assign remaining open findings in Security Center.",
          "Generate and email the Monthly White-Label Executive PDF report to clients.",
        ],
      };
    }

    setMessages((prev) => [...prev, reply]);
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-400" /> AI Security Assistant
          </h1>
          <p className="text-xs text-slate-500">Natural language security diagnostics, risk prioritization, and guided remediation.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-500">
          <ShieldCheck className="h-3.5 w-3.5" /> Read-Only Advisory Mode (Never modifies live sites)
        </span>
      </div>

      {/* Suggested Prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => ask(s)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:border-cyan-500/50 hover:text-cyan-400 transition-colors"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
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
                  <span className="flex items-center gap-1.5"><Bot className="h-3.5 w-3.5" /> SecureSitePro AI</span>
                  {m.confidence && <span className="font-mono text-emerald-500">Confidence: {m.confidence}%</span>}
                </div>
              )}
              <p className="leading-relaxed">{m.text}</p>
              {m.evidence && (
                <div className="rounded-lg bg-slate-950 p-2.5 font-mono text-[11px] text-cyan-400">{m.evidence}</div>
              )}
              {m.actions && (
                <div className="space-y-1 pt-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Recommended Action Plan</p>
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

      {/* Input Bar */}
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
          placeholder="Ask about vulnerabilities, uptime drops, Core Web Vitals, or monthly summaries..."
          className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] px-4 py-3 text-xs outline-none focus:border-cyan-500"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-3 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <Send className="h-3.5 w-3.5" /> Ask AI
        </button>
      </form>
    </div>
  );
}
