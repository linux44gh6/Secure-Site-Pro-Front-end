"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, Loader2, RefreshCw, ShieldCheck, Trash2, UserPlus, Users } from "lucide-react";
import { backendApi } from "@/lib/api";
import { useApp } from "@/components/providers/AppProvider";
import { StatusBadge } from "@/components/ui/Badges";

interface LiveMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  mfaEnabled: boolean;
  status: string;
  joinedAt: string;
}

export default function TeamPage() {
  const { workspace } = useApp();
  const [members, setMembers] = useState<LiveMember[]>([]);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("SECURITY_ANALYST");
  const [inviting, setInviting] = useState(false);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getTeamMembers(workspace.id);
    if (!res.ok) {
      setError(res.error);
      setMembers([]);
    } else {
      setMembers(res.data.members || []);
      setSource(res.data.source || "");
    }
    setLoading(false);
  }, [workspace.id]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    setError(null);
    const res = await backendApi.inviteTeamMember(
      { email: inviteEmail.trim(), role: inviteRole },
      workspace.id
    );
    setInviting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setMembers((prev) => [res.data.member, ...prev]);
    setInviteEmail("");
  };

  const handleRemove = async (id: string) => {
    setError(null);
    const res = await backendApi.removeTeamMember(id, workspace.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Team & Role Permissions</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Invite team members and manage RBAC roles in PostgreSQL for {workspace.name}.
          </p>
        </div>
        <button
          onClick={loadMembers}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-blue-500/50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Real Invite Bar */}
      <form onSubmit={handleInvite} className="surface-card p-4 flex flex-wrap items-center gap-3">
        <input
          type="email"
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          placeholder="teammate@agency.com"
          className="flex-1 min-w-[220px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs outline-none focus:border-blue-500"
          required
        />
        <select
          value={inviteRole}
          onChange={(e) => setInviteRole(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#081020] px-3 py-2 text-xs outline-none"
        >
          {["ADMIN", "MANAGER", "SECURITY_ANALYST", "DEVELOPER", "VIEWER", "CLIENT"].map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <button
          type="submit"
          disabled={inviting}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
        >
          {inviting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserPlus className="h-3.5 w-3.5" />}
          Invite Member
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="surface-card overflow-x-auto">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            <p>Loading workspace team members from PostgreSQL...</p>
          </div>
        ) : members.length === 0 ? (
          <div className="py-16 text-center space-y-2 text-xs text-slate-400">
            <Users className="h-7 w-7 text-slate-500 mx-auto" />
            <p className="font-semibold text-slate-300">No members recorded in this workspace yet</p>
            <p>Use the invite bar above to add team members directly to PostgreSQL.</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Workspace Role</th>
                <th className="px-4 py-3">MFA</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined / Invited</th>
                <th className="px-4 py-3 text-right">Action</th>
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
                  <td className="px-4 py-3.5 text-slate-400">{new Date(m.joinedAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3.5 text-right">
                    {m.role !== "OWNER" && (
                      <button
                        onClick={() => handleRemove(m.id)}
                        className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-400 hover:border-red-500/50 hover:text-red-500"
                        title="Remove member"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
