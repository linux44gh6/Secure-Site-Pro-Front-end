import React from "react";
import { CustomerShell } from "@/components/layout/CustomerShell";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <CustomerShell>{children}</CustomerShell>;
}
