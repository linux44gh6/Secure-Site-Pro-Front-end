"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, Loader2, RefreshCw, Search, Users } from "lucide-react";
import { backendApi } from "@/lib/api";
import { StatusBadge } from "@/components/ui/Badges";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  country: string;
  role: string;
  workspaces: number;
  status: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await backendApi.getAdminUsers();
    if (!res.ok) {
      setError(res.error);
      setUsers([]);
    } else {
      setUsers(res.data.users || []);
      setSource(res.data.source || "");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const toggleStatus = async (id: string) => {
    setBusyId(id);
    setError(null);
    const res = await backendApi.toggleAdminUserStatus(id);
    setBusyId(null);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: res.data.status } : u))
    );
  };

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(q.toLowerCase()) ||
      u.email.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Users Management</h1>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {source === "postgresql_primary" ? "PostgreSQL Live" : "Live API"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real registered accounts from PostgreSQL. Suspend or reactivate user access.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search users..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] pl-9 pr-3 py-2 text-xs outline-none"
            />
          </div>
          <button
            onClick={loadUsers}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-semibold hover:border-cyan-500/50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="surface-card overflow-x-auto">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-cyan-500" />
            <p>Loading users from PostgreSQL...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2 text-xs text-slate-400">
            <Users className="h-7 w-7 text-slate-500 mx-auto" />
            <p>No users found in PostgreSQL yet.</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Platform Role</th>
                <th className="px-4 py-3">Workspaces</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-[11px] text-slate-400">{u.email}</p>
                  </td>
                  <td className="px-4 py-3.5">{u.country}</td>
                  <td className="px-4 py-3.5 font-semibold text-cyan-500">{u.role}</td>
                  <td className="px-4 py-3.5 font-mono">{u.workspaces}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => toggleStatus(u.id)}
                      disabled={busyId === u.id}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium hover:border-cyan-500 disabled:opacity-50"
                    >
                      {busyId === u.id ? "Updating..." : u.status === "Active" ? "Suspend" : "Reactivate"}
                    </button>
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
