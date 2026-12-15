"use client";

import React, { useState } from "react";
import { AlertTriangle, History, KeyRound, Laptop, LogOut, ShieldCheck, Smartphone, Trash2, User } from "lucide-react";

const SESSIONS = [
  { id: "s1", device: "Chrome 131 on Linux", location: "Dhaka, BD", ip: "103.112.44.18", current: true, time: "Active now" },
  { id: "s2", device: "Safari on iPhone 16 Pro", location: "Dhaka, BD", ip: "103.112.44.92", current: false, time: "2 hours ago" },
  { id: "s3", device: "Firefox on macOS", location: "Singapore, SG", ip: "18.141.90.12", current: false, time: "2 days ago" },
];

const LOGIN_HISTORY = [
  { time: "Dec 15, 14:20 UTC", method: "Email + 2FA (TOTP)", ip: "103.112.44.18", status: "Success" },
  { time: "Dec 14, 09:11 UTC", method: "Google OAuth", ip: "103.112.44.92", status: "Success" },
  { time: "Dec 12, 22:45 UTC", method: "Password Attempt", ip: "185.220.101.4", status: "Blocked (Rate Limit)" },
];

export default function SettingsPage() {
  const [mfa, setMfa] = useState(true);
  const [saved, setSaved] = useState(false);
  const [sessions, setSessions] = useState(SESSIONS);

  return (
    <div className="space-y-6 max-w-4xl animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Account, Devices & Security Settings</h1>
        <p className="text-xs text-slate-500">
          Profile management, Two-Factor Authentication (2FA), active devices/sessions, login activity, and GDPR account controls.
        </p>
      </div>

      {/* Profile */}
      <div className="surface-card p-6 space-y-4">
        <h2 className="text-sm font-bold flex items-center gap-2"><User className="h-4 w-4 text-blue-500" /> Profile Information</h2>
        <div className="grid sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-medium mb-1">Full Name</label>
            <input defaultValue="Milon Hossain" className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 outline-none focus:border-blue-500" />
          </div>
          <div>
            <label className="block font-medium mb-1">Email Address (Verified ✓)</label>
            <input defaultValue="milon@abcdigital.agency" className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 outline-none focus:border-blue-500" />
          </div>
          <div>
            <label className="block font-medium mb-1">Time Zone</label>
            <input defaultValue="Asia/Dhaka (UTC+06:00)" className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 outline-none" />
          </div>
          <div>
            <label className="block font-medium mb-1">Language & Date Format</label>
            <input defaultValue="English (Global) · YYYY-MM-DD" className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 outline-none" />
          </div>
        </div>
        <button
          onClick={() => {
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
          }}
          className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          {saved ? "Changes Saved ✓" : "Save Profile"}
        </button>
      </div>

      {/* 2FA & Device/Session Management */}
      <div className="surface-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Two-Factor Authentication (2FA)</h2>
            <p className="text-xs text-slate-500">Protect your multi-tenant account with TOTP authenticator app verification.</p>
          </div>
          <button
            onClick={() => setMfa(!mfa)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${mfa ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30" : "bg-blue-600 text-white"}`}
          >
            {mfa ? "2FA Enabled ✓" : "Enable 2FA"}
          </button>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-xs font-bold flex items-center gap-1.5"><Laptop className="h-4 w-4 text-cyan-500" /> Active Devices & Sessions</p>
          {sessions.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs">
              <div className="flex items-center gap-3">
                {s.device.includes("iPhone") ? <Smartphone className="h-4 w-4 text-slate-400" /> : <Laptop className="h-4 w-4 text-slate-400" />}
                <div>
                  <p className="font-semibold">{s.device}</p>
                  <p className="text-[11px] text-slate-400 font-mono">{s.location} · {s.ip} · {s.time}</p>
                </div>
              </div>
              {s.current ? (
                <span className="text-[11px] font-semibold text-emerald-500 flex items-center gap-1"><KeyRound className="h-3.5 w-3.5" /> Current Session</span>
              ) : (
                <button
                  onClick={() => setSessions((prev) => prev.filter((item) => item.id !== s.id))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1 text-[11px] text-red-500 hover:bg-red-500/10"
                >
                  <LogOut className="h-3 w-3" /> Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Login Activity History */}
      <div className="surface-card p-6 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2"><History className="h-4 w-4 text-blue-500" /> Login Activity History</h2>
        <div className="space-y-2 text-xs">
          {LOGIN_HISTORY.map((h) => (
            <div key={h.time} className="flex flex-wrap items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3">
              <div>
                <p className="font-semibold">{h.method}</p>
                <p className="font-mono text-[11px] text-slate-400">{h.time} · IP {h.ip}</p>
              </div>
              <span className={`text-[11px] font-semibold ${h.status === "Success" ? "text-emerald-500" : "text-red-500"}`}>
                {h.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone: Deactivation & Deletion */}
      <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-red-500 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" /> Account Deactivation & GDPR Deletion
          </h2>
          <p className="text-xs text-slate-500">Temporarily deactivate your account or permanently erase all personal data.</p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-xl border border-amber-500/40 px-3.5 py-2 text-xs font-semibold text-amber-500 hover:bg-amber-500/10">
            Deactivate Account
          </button>
          <button className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500">
            <Trash2 className="h-3.5 w-3.5" /> Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
