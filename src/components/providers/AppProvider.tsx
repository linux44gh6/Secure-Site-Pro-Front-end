"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { WORKSPACES, type Workspace } from "@/lib/mock-data";

interface AppContextType {
  theme: "dark" | "light";
  toggleTheme: () => void;
  workspace: Workspace;
  setWorkspace: (ws: Workspace) => void;
  workspaces: Workspace[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [workspace, setWorkspace] = useState<Workspace>(WORKSPACES[0]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  return (
    <AppContext.Provider value={{ theme, toggleTheme, workspace, setWorkspace, workspaces: WORKSPACES }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
