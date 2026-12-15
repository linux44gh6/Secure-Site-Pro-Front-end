"use client";

import React, { useState } from "react";
import { CheckCircle2, Database, HardDrive, Play, RotateCcw } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badges";

const INITIAL_BACKUPS = [
  { id: "BKP-904", site: "shop.apexcommerce.io", type: "Full Site + PostgreSQL DB", size: "1.84 GB", storage: "AWS S3 (us-east-1)", retention: "30 Days", time: "2 hours ago", status: "Healthy" },
  { id: "BKP-903", site: "app.finpulse.com", type: "Database Snapshot", size: "640 MB", storage: "Cloudflare R2", retention: "90 Days", time: "6 hours ago", status: "Healthy" },
  { id: "BKP-902", site: "novahealth.org", type: "Full Site + Media", size: "3.12 GB", storage: "AWS S3 (eu-west-1)", retention: "60 Days", time: "12 hours ago", status: "Healthy" },
  { id: "BKP-901", site: "portal.orbitlogistics.net", type: "Full Site + DB", size: "—", storage: "AWS S3", retention: "14 Days", time: "38 hours ago", status: "Failed" },
];

export default function BackupsPage() {
  const [backups, setBackups] = useState(INITIAL_BACKUPS);
  const [notice, setNotice] = useState<string | null>(null);

  const triggerManual = () => {
    const newBkp = {
      id: `BKP-${Math.floor(905 + Math.random() * 90)}`,
      site: "shop.apexcommerce.io",
      type: "Manual Full Site + DB",
      size: "1.85 GB",
      storage: "AWS S3 (us-east-1)",
      retention: "30 Days",
      time: "Just now",
      status: "Healthy",
    };
    setBackups([newBkp, ...backups]);
    setNotice("Manual encrypted backup completed and checksum-verified.");
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-cyan-500" /> Backup & Recovery Management
          </h1>
          <p className="text-xs text-slate-500">
            Automated & manual website/database backups, storage usage, retention policies, and verified one-click restoration.
          </p>
        </div>
        <button
          onClick={triggerManual}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          <Play className="h-3.5 w-3.5" /> Trigger Manual Backup
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-500 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-card p-5 space-y-2">
          <div className="flex justify-between text-xs"><span className="text-slate-500">Storage Usage</span><span className="font-mono font-bold">42.6 / 100 GB</span></div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"><div className="h-full w-[43%] bg-cyan-500 rounded-full" /></div>
          <p className="text-[11px] text-slate-400">Encrypted AES-256 at rest</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Backup Success Rate (30d)</p>
          <p className="mt-1 text-2xl font-bold text-emerald-500">98.4%</p>
          <p className="text-[11px] text-slate-400">1 failed job alerted via Slack</p>
        </div>
        <div className="surface-card p-5">
          <p className="text-xs text-slate-500">Retention Policy</p>
          <p className="mt-1 text-2xl font-bold text-blue-500">30–90 Days</p>
          <p className="text-[11px] text-slate-400">Automatic daily & weekly rotation</p>
        </div>
      </div>

      <div className="surface-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-[#081020] text-[11px] uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-3">Backup ID & Site</th>
              <th className="px-4 py-3">Scope</th>
              <th className="px-4 py-3">Storage & Size</th>
              <th className="px-4 py-3">Retention</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Recovery</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {backups.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3.5">
                  <p className="font-mono font-semibold text-blue-500">{b.id}</p>
                  <p className="font-medium">{b.site}</p>
                </td>
                <td className="px-4 py-3.5 flex items-center gap-1.5"><Database className="h-3.5 w-3.5 text-slate-400" /> {b.type}</td>
                <td className="px-4 py-3.5 font-mono text-[11px]">{b.storage} · {b.size}</td>
                <td className="px-4 py-3.5">{b.retention} · {b.time}</td>
                <td className="px-4 py-3.5"><StatusBadge status={b.status} /></td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    onClick={() => setNotice(`Initiated verified restore preview for ${b.site} (${b.id}).`)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 font-semibold hover:border-blue-500 hover:text-blue-500"
                  >
                    <RotateCcw className="h-3 w-3" /> Restore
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
