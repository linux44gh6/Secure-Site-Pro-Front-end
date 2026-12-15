"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badges";

const INITIAL_USERS = [
  { id: "usr-1", name: "Milon Hossain", email: "milon@abcdigital.agency", country: "Bangladesh", plan: "Agency", workspaces: 2, status: "Active" },
  { id: "usr-2", name: "Daniel Brooks", email: "daniel@apexcommerce.io", country: "United States", plan: "Business", workspaces: 1, status: "Active" },
  { id: "usr-3", name: "Priya Nair", email: "priya@finpulse.com", country: "United Kingdom", plan: "Enterprise", workspaces: 3, status: "Active" },
  { id: "usr-4", name: "Henrik Lindqvist", email: "henrik@orbitlogistics.net", country: "Germany", plan: "Pro", workspaces: 1, status: "Suspended" },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [q, setQ] = useState("");

  const toggleStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: u.status === "Active" ? "Suspended" : "Active" } : u))
    );
  };

  const filtered = users.filter(
    (u) => u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users Management</h1>
          <p className="text-xs text-slate-500">Inspect platform users, workspaces, subscriptions, and manage account status.</p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search users..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1427] pl-9 pr-3 py-2 text-xs outline-none"
          />
        </div>
      </div>

      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">Plan</th>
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
                <td className="px-4 py-3.5 font-semibold text-cyan-500">{u.plan}</td>
                <td className="px-4 py-3.5 font-mono">{u.workspaces}</td>
                <td className="px-4 py-3.5"><StatusBadge status={u.status} /></td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    onClick={() => toggleStatus(u.id)}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium hover:border-cyan-500"
                  >
                    {u.status === "Active" ? "Suspend" : "Reactivate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
