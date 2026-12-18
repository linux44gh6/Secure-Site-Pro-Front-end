"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  History,
  KeyRound,
  Laptop,
  LogOut,
  QrCode,
  ShieldCheck,
  ShieldOff,
  Smartphone,
  Trash2,
  User,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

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

const SETUP_SECRET = "JBSW Y3DP EHPK 3PXP";
const RECOVERY_CODES = [
  "SSP-8492-K9Q1",
  "SSP-3019-M4X8",
  "SSP-7721-P2V5",
  "SSP-5104-R8N3",
  "SSP-6638-T1W9",
  "SSP-2947-B5Z2",
  "SSP-9183-H6L4",
  "SSP-4405-C7D0",
];

// Deterministic crisp SVG QR pattern for TOTP setup preview
function TotpQrSvg() {
  const size = 21;
  const cells: { x: number; y: number }[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTopLeft = x < 7 && y < 7;
      const inTopRight = x >= size - 7 && y < 7;
      const inBottomLeft = x < 7 && y >= size - 7;

      const isFinder = (ox: number, oy: number) => {
        const lx = x - ox;
        const ly = y - oy;
        if (lx === 0 || lx === 6 || ly === 0 || ly === 6) return true;
        if (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4) return true;
        return false;
      };

      if (inTopLeft) {
        if (isFinder(0, 0)) cells.push({ x, y });
      } else if (inTopRight) {
        if (isFinder(size - 7, 0)) cells.push({ x, y });
      } else if (inBottomLeft) {
        if (isFinder(0, size - 7)) cells.push({ x, y });
      } else if (((x * 7 + y * 13 + x * y) % 3 === 0) || ((x + y * 2) % 5 === 0)) {
        cells.push({ x, y });
      }
    }
  }

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-40 w-40 rounded-xl bg-white p-2.5 shadow-inner">
      {cells.map((c, idx) => (
        <rect key={idx} x={c.x} y={c.y} width="0.92" height="0.92" rx="0.15" fill="#060b18" />
      ))}
    </svg>
  );
}

export default function SettingsPage() {
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [saved, setSaved] = useState(false);
  const [sessions, setSessions] = useState(SESSIONS);

  // 2FA Setup Wizard State
  const [show2faModal, setShow2faModal] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);

  const openSetupWizard = () => {
    setStep(1);
    setOtpCode("");
    setOtpError(null);
    setShow2faModal(true);
  };

  const verifyOtpAndEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = otpCode.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(clean)) {
      setOtpError("Please enter a valid 6-digit code from your authenticator app.");
      return;
    }
    setOtpError(null);
    await apiRequest("/auth/2fa/toggle", {
      method: "POST",
      body: JSON.stringify({ enabled: true, code: clean }),
    });
    setMfaEnabled(true);
    setStep(3);
  };

  const disable2fa = async () => {
    await apiRequest("/auth/2fa/toggle", {
      method: "POST",
      body: JSON.stringify({ enabled: false }),
    });
    setMfaEnabled(false);
  };

  const copySecret = () => {
    navigator.clipboard?.writeText(SETUP_SECRET.replace(/\s+/g, ""));
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 1800);
  };

  const copyRecoveryCodes = () => {
    navigator.clipboard?.writeText(RECOVERY_CODES.join("\n"));
    setCopiedCodes(true);
    setTimeout(() => setCopiedCodes(false), 1800);
  };

  const downloadRecoveryCodes = () => {
    const blob = new Blob(
      [
        "SecureSitePro — 2FA Backup Recovery Codes\n" +
          "Keep these codes in a safe place. Each code can be used once.\n\n" +
          RECOVERY_CODES.join("\n"),
      ],
      { type: "text/plain" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "securesitepro-2fa-recovery-codes.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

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
        <h2 className="text-sm font-bold flex items-center gap-2">
          <User className="h-4 w-4 text-blue-500" /> Profile Information
        </h2>
        <div className="grid sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-medium mb-1">Full Name</label>
            <input
              defaultValue="Milon Hossain"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Email Address (Verified ✓)</label>
            <input
              defaultValue="milon@abcdigital.agency"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Time Zone</label>
            <input
              defaultValue="Asia/Dhaka (UTC+06:00)"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 outline-none"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Language & Date Format</label>
            <input
              defaultValue="English (Global) · YYYY-MM-DD"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2.5 outline-none"
            />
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

      {/* Two-Factor Authentication (2FA) Dedicated Card */}
      <div className="surface-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className={`h-5 w-5 ${mfaEnabled ? "text-emerald-500" : "text-amber-500"}`} />
              <h2 className="text-sm font-bold">Two-Factor Authentication (2FA)</h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  mfaEnabled
                    ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30"
                    : "bg-amber-500/15 text-amber-500 border border-amber-500/30"
                }`}
              >
                {mfaEnabled ? "Enabled" : "Not Configured"}
              </span>
            </div>
            <p className="text-xs text-slate-500 max-w-xl">
              Add an extra layer of protection to your multi-tenant workspace using an authenticator app (Google Authenticator, Authy, 1Password, or Microsoft Authenticator).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mfaEnabled ? (
              <>
                <button
                  onClick={() => setShowRecoveryModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-blue-500/40"
                >
                  <KeyRound className="h-3.5 w-3.5 text-cyan-500" /> Backup Codes
                </button>
                <button
                  onClick={openSetupWizard}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-blue-500/40"
                >
                  <QrCode className="h-3.5 w-3.5 text-blue-500" /> Reconfigure
                </button>
                <button
                  onClick={disable2fa}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-600 hover:text-white transition-colors"
                >
                  <ShieldOff className="h-3.5 w-3.5" /> Disable 2FA
                </button>
              </>
            ) : (
              <button
                onClick={openSetupWizard}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500"
              >
                <QrCode className="h-4 w-4" /> Set Up 2FA Authenticator
              </button>
            )}
          </div>
        </div>

        {/* Active Devices & Sessions */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-xs font-bold flex items-center gap-1.5">
            <Laptop className="h-4 w-4 text-cyan-500" /> Active Devices & Sessions
          </p>
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs"
            >
              <div className="flex items-center gap-3">
                {s.device.includes("iPhone") ? (
                  <Smartphone className="h-4 w-4 text-slate-400" />
                ) : (
                  <Laptop className="h-4 w-4 text-slate-400" />
                )}
                <div>
                  <p className="font-semibold">{s.device}</p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {s.location} · {s.ip} · {s.time}
                  </p>
                </div>
              </div>
              {s.current ? (
                <span className="text-[11px] font-semibold text-emerald-500 flex items-center gap-1">
                  <KeyRound className="h-3.5 w-3.5" /> Current Session
                </span>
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
        <h2 className="text-sm font-bold flex items-center gap-2">
          <History className="h-4 w-4 text-blue-500" /> Login Activity History
        </h2>
        <div className="space-y-2 text-xs">
          {LOGIN_HISTORY.map((h) => (
            <div key={h.time} className="flex flex-wrap items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3">
              <div>
                <p className="font-semibold">{h.method}</p>
                <p className="font-mono text-[11px] text-slate-400">
                  {h.time} · IP {h.ip}
                </p>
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

      {/* 3-Step Interactive 2FA Setup Wizard Modal */}
      {show2faModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
          <div className="w-full max-w-md surface-card p-6 space-y-5 shadow-2xl animate-fade-up">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-500">Step {step} of 3</p>
                <h2 className="text-base font-bold">
                  {step === 1 && "Scan QR Code with Authenticator App"}
                  {step === 2 && "Verify 6-Digit Authenticator Code"}
                  {step === 3 && "Save Your Backup Recovery Codes"}
                </h2>
              </div>
              <button onClick={() => setShow2faModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Stepper Progress */}
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-1.5 rounded-full transition-colors ${
                    step >= s ? "bg-blue-600" : "bg-slate-200 dark:bg-slate-800"
                  }`}
                />
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-500">
                  Open Google Authenticator, Authy, or 1Password and scan this QR code, or enter the setup key manually.
                </p>
                <div className="flex justify-center py-2">
                  <TotpQrSvg />
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] uppercase text-slate-400">Manual Setup Key</p>
                    <p className="font-mono text-xs font-bold text-cyan-500 tracking-wider">{SETUP_SECRET}</p>
                  </div>
                  <button
                    type="button"
                    onClick={copySecret}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold hover:border-blue-500"
                  >
                    {copiedSecret ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedSecret ? "Copied" : "Copy"}
                  </button>
                </div>
                <button
                  onClick={() => setStep(2)}
                  className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Continue to Verification →
                </button>
              </div>
            )}

            {step === 2 && (
              <form onSubmit={verifyOtpAndEnable} className="space-y-4">
                <p className="text-xs text-slate-500">
                  Enter the 6-digit TOTP code currently displayed in your authenticator app to confirm setup.
                </p>
                <input
                  autoFocus
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="w-full text-center tracking-[0.55em] font-mono text-2xl font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent py-3.5 outline-none focus:border-blue-500"
                  required
                />
                {otpError && <p className="text-xs text-red-500">{otpError}</p>}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 py-2.5 text-xs font-semibold"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    Verify & Enable 2FA
                  </button>
                </div>
              </form>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-500 font-semibold">
                  <CheckCircle2 className="h-4 w-4 shrink-0" /> Two-Factor Authentication is now active!
                </div>
                <p className="text-xs text-slate-500">
                  Save these one-time recovery codes in a secure password manager in case you lose access to your phone.
                </p>
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-3.5 font-mono text-xs text-center">
                  {RECOVERY_CODES.map((code) => (
                    <span key={code} className="text-slate-700 dark:text-cyan-400">
                      {code}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={copyRecoveryCodes}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 py-2 text-xs font-semibold hover:border-blue-500"
                  >
                    {copiedCodes ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedCodes ? "Copied All" : "Copy Codes"}
                  </button>
                  <button
                    type="button"
                    onClick={downloadRecoveryCodes}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 py-2 text-xs font-semibold hover:border-blue-500"
                  >
                    <Download className="h-3.5 w-3.5" /> Download .txt
                  </button>
                </div>
                <button
                  onClick={() => setShow2faModal(false)}
                  className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  I Have Saved My Recovery Codes
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick View Recovery Codes Modal */}
      {showRecoveryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm surface-card p-6 space-y-4 shadow-2xl animate-fade-up">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">2FA Backup Recovery Codes</h2>
              <button onClick={() => setShowRecoveryModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 dark:bg-[#081020] border border-slate-200 dark:border-slate-800 p-3 font-mono text-xs text-center">
              {RECOVERY_CODES.map((code) => (
                <span key={code} className="text-cyan-500">{code}</span>
              ))}
            </div>
            <button
              onClick={downloadRecoveryCodes}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Download className="h-3.5 w-3.5" /> Download Recovery Codes (.txt)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
