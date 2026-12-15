"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#060b18] p-6">
      <div className="w-full max-w-md surface-card p-8 space-y-6 animate-fade-up">
        <BrandLogo />
        {sent ? (
          <div className="space-y-4 text-center py-4">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
            <h1 className="text-xl font-bold">Reset link sent</h1>
            <p className="text-xs text-slate-500">
              We sent a password recovery link to <span className="font-semibold text-slate-900 dark:text-white">{email}</span>.
            </p>
            <Link
              href="/reset-password"
              className="inline-block w-full rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Continue to Reset Password Demo →
            </Link>
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-xl font-bold">Forgot your password?</h1>
              <p className="mt-1 text-xs text-slate-500">Enter your work email and we will send you a secure reset link.</p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-4"
            >
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="milon@abcdigital.agency"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <button className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500">
                Send Recovery Link
              </button>
            </form>
          </>
        )}
        <Link href="/login" className="flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-blue-500">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
        </Link>
      </div>
    </div>
  );
}
