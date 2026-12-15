"use client";

import React, { useState } from "react";
import { ShieldCheck, UserPlus, Users } from "lucide-react";
import { TEAM_MEMBERS, type TeamMember } from "@/lib/mock-data";
import { StatusBadge } from "@/components/ui/Badges";

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>(TEAM_MEMBERS);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<TeamMember["role"]>("Security Analyst");

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setMembers([
      ...members,
      {
        id: `tm-${Date.now()}`,
        name: inviteEmail.split("@")[0],
        email: inviteEmail,
        role: inviteRole,
        status: "Invited",
        lastActive: "Just invited",
        mfaEnabled: false,
      },
    ]);
    setInviteEmail("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Team & Role Permissions</h1>
        <p className="text-xs text-slate-500">
          Granular workspace RBAC: Owner, Admin, Manager, Security Analyst, Developer, Viewer, and Restricted Client roles.
        </p>
      </div>

      {/* Quick Invite Bar */}
      <form onSubmit={handleInvite} className="surface-card p-4 flex flex-wrap items-center gap-3">
        <input
          type="email"
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          placeholder="teammate@agency.com"
          className="flex-1 min-w-[200px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs outline-none focus:border-blue-500"
          required
        />
        <select
          value={inviteRole}
          onChange={(e) => setInviteRole(e.target.value as TeamMember["role"])}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#081020] px-3 py-2 text-xs outline-none"
        >
          {["Admin", "Manager", "Security Analyst", "Developer", "Viewer", "Client"].map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <UserPlus className="h-3.5 w-3.5" /> Invite Member
        </button>
      </form>

      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Workspace Role</th>
              <th className="px-4 py-3">MFA</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last Active</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {members.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                <td className="px-4 py-3.5">
                  <p className="font-semibold">{m.name}</p>
                  <p className="text-[11px] text-slate-400">{m.email}</p>
                </td>
                <td className="px-4 py-3.5">
                  <span className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-500">
                    {m.role}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  {m.mfaEnabled ? (
                    <span className="inline-flex items-center gap-1 text-emerald-500 font-medium">
                      <ShieldCheck className="h-3.5 w-3.5" /> Enabled
                    </span>
                  ) : (
                    <span className="text-amber-500">Not set</span>
                  )}
                </td>
                <td className="px-4 py-3.5"><StatusBadge status={m.status} /></td>
                <td className="px-4 py-3.5 text-slate-400">{m.lastActive}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
