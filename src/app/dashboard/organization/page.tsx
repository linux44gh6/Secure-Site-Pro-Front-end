"use client";

import React, { useState } from "react";
import { Building2, Check, Plus, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { type Workspace } from "@/lib/mock-data";

export default function OrganizationPage() {
  const { workspace, setWorkspace, workspaces } = useApp();
  const [orgList, setOrgList] = useState<Workspace[]>(workspaces);
  const [newOrgName, setNewOrgName] = useState("");
  const [newOrgType, setNewOrgType] = useState<Workspace["type"]>("Agency");

  const createOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgName.trim()) return;
    const created: Workspace = {
      id: `ws-${Date.now()}`,
      name: newOrgName,
      type: newOrgType,
      plan: "Starter ($9/mo)",
      websitesCount: 0,
      clientsCount: 0,
      membersCount: 1,
    };
    setOrgList([created, ...orgList]);
    setWorkspace(created);
    setNewOrgName("");
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Building2 className="h-5 w-5 text-blue-500" /> Organizations & Workspaces
          </h1>
          <p className="text-xs text-slate-500">
            Create isolated multi-tenant organizations, switch active context, and inspect tenant activity logs.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-500">
          <ShieldCheck className="h-3.5 w-3.5" /> Strict Tenant Data Isolation Active
        </span>
      </div>

      {/* Create Organization */}
      <form onSubmit={createOrg} className="surface-card p-5 flex flex-wrap items-center gap-3">
        <input
          value={newOrgName}
          onChange={(e) => setNewOrgName(e.target.value)}
          placeholder="New organization / agency name..."
          className="flex-1 min-w-[220px] rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-xs outline-none focus:border-blue-500"
          required
        />
        <select
          value={newOrgType}
          onChange={(e) => setNewOrgType(e.target.value as Workspace["type"])}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#081020] px-3 py-2 text-xs outline-none"
        >
          <option value="Agency">Agency</option>
          <option value="Business">Business</option>
          <option value="Personal">Personal</option>
          <option value="Enterprise">Enterprise</option>
        </select>
        <button className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500">
          <Plus className="h-3.5 w-3.5" /> Create Organization
        </button>
      </form>

      {/* Organizations Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {orgList.map((org) => {
          const active = workspace.id === org.id;
          return (
            <div
              key={org.id}
              className={`surface-card p-5 flex flex-col justify-between space-y-4 ${
                active ? "border-blue-500 ring-1 ring-blue-500/40" : ""
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold">{org.name}</h3>
                  <p className="text-xs text-slate-500">{org.type} Workspace · {org.plan}</p>
                </div>
                {active ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/15 px-2.5 py-0.5 text-[11px] font-semibold text-blue-500">
                    <Check className="h-3 w-3" /> Active
                  </span>
                ) : (
                  <button
                    onClick={() => setWorkspace(org)}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1 text-xs font-semibold hover:border-blue-500"
                  >
                    Switch
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3 text-center text-xs">
                <div><p className="text-[10px] text-slate-400">Websites</p><p className="font-bold">{org.websitesCount}</p></div>
                <div><p className="text-[10px] text-slate-400">Clients</p><p className="font-bold">{org.clientsCount}</p></div>
                <div><p className="text-[10px] text-slate-400">Members</p><p className="font-bold">{org.membersCount}</p></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
