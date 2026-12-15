"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Github, Lock, Mail, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("milon@abcdigital.agency");
  const [password, setPassword] = useState("••••••••••••");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50 dark:bg-[#060b18]">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#0a132c] via-[#0e1d44] to-[#081020] text-white border-r border-slate-800">
        <Link href="/">
          <BrandLogo />
        </Link>
        <div className="space-y-4 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
            <ShieldCheck className="h-3.5 w-3.5" /> MFA & Session Protection Enabled
          </div>
          <h1 className="text-3xl font-bold leading-tight">
            One platform. Every website. Complete visibility and protection.
          </h1>
          <p className="text-sm text-slate-300">
            Sign in to access your multi-tenant workspaces, real-time security findings, global uptime monitors, and client portals.
          </p>
        </div>
        <p className="text-xs text-slate-400">Protected by rate limiting, brute-force defense & strict tenant isolation.</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden">
            <BrandLogo />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-500">Sign in to your SecureSitePro workspace</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => router.push("/dashboard")}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] py-2.5 text-xs font-semibold hover:border-blue-500/50"
            >
              <span className="font-bold text-blue-500">G</span> Google
            </button>
            <button
              onClick={() => router.push("/dashboard")}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] py-2.5 text-xs font-semibold hover:border-blue-500/50"
            >
              <Github className="h-4 w-4" /> GitHub
            </button>
          </div>

          <div className="relative flex items-center justify-center text-xs text-slate-400">
            <span className="w-full border-t border-slate-200 dark:border-slate-800" />
            <span className="bg-slate-50 dark:bg-[#060b18] px-3 whitespace-nowrap">or continue with email</span>
            <span className="w-full border-t border-slate-200 dark:border-slate-800" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">Work Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  required
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Password</label>
                <Link href="/forgot-password" className="text-xs text-blue-500 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500"
            >
              Sign In to Dashboard <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="text-center text-xs text-slate-500">
            New to SecureSitePro?{" "}
            <Link href="/register" className="font-semibold text-blue-500 hover:underline">
              Create free account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
