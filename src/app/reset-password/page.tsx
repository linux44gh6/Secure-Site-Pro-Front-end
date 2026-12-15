"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lock } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function ResetPasswordPage() {
  const [done, setDone] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#060b18] p-6">
      <div className="w-full max-w-md surface-card p-8 space-y-6 animate-fade-up">
        <BrandLogo />
        {done ? (
          <div className="space-y-4 text-center py-4">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
            <h1 className="text-xl font-bold">Password updated</h1>
            <p className="text-xs text-slate-500">All other active sessions have been revoked for security.</p>
            <Link href="/login" className="inline-block w-full rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white">
              Sign In with New Password
            </Link>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDone(true);
            }}
            className="space-y-4"
          >
            <div>
              <h1 className="text-xl font-bold">Set a new password</h1>
              <p className="mt-1 text-xs text-slate-500">Use at least 12 characters with numbers and symbols.</p>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                placeholder="New password"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                placeholder="Confirm new password"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <button className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500">
              Update Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
