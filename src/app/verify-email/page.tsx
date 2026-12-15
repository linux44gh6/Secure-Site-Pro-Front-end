"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, MailCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function VerifyEmailPage() {
  const [verified, setVerified] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#060b18] p-6">
      <div className="w-full max-w-md surface-card p-8 text-center space-y-5 animate-fade-up">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        {verified ? (
          <>
            <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
            <h1 className="text-xl font-bold">Email Verified!</h1>
            <p className="text-xs text-slate-500">Your SecureSitePro account is active and ready for multi-tenant workspaces.</p>
            <Link href="/dashboard" className="block w-full rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white">
              Go to Dashboard
            </Link>
          </>
        ) : (
          <>
            <MailCheck className="h-12 w-12 text-blue-500 mx-auto" />
            <h1 className="text-xl font-bold">Verify your email address</h1>
            <p className="text-xs text-slate-500">
              Enter the 6-digit verification code sent to <span className="font-mono text-blue-500">milon@abcdigital.agency</span>.
            </p>
            <input
              defaultValue="482910"
              className="w-full text-center tracking-[0.5em] font-mono text-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent py-3 outline-none focus:border-blue-500"
            />
            <button
              onClick={() => setVerified(true)}
              className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Verify Email
            </button>
          </>
        )}
      </div>
    </div>
  );
}
