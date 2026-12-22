"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { WORKSPACES, type Workspace } from "@/lib/mock-data";
import { backendApi, getAuthToken, setAuthToken, type AuthUser } from "@/lib/api";

interface AppContextType {
  theme: "dark" | "light";
  toggleTheme: () => void;
  workspace: Workspace;
  setWorkspace: (ws: Workspace) => void;
  workspaces: Workspace[];
  user: AuthUser | null;
  authLoading: boolean;
  setAuthSession: (token: string, user: AuthUser, workspaces?: Workspace[]) => void;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [workspaces, setWorkspaces] = useState<Workspace[]>(WORKSPACES);
  const [workspace, setWorkspace] = useState<Workspace>(WORKSPACES[0]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const lastClickPos = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem("ssp-theme");
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
    }

    const onPointerDown = (e: PointerEvent) => {
      lastClickPos.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    // Hydrate real authenticated user from PostgreSQL via Bearer JWT
    const token = getAuthToken();
    if (token) {
      backendApi.getMe().then((res) => {
        if (res.ok) {
          setUser(res.data.user);
          if (res.data.workspaces?.length) {
            setWorkspaces(res.data.workspaces);
            setWorkspace(res.data.workspaces[0]);
          }
        } else if (res.status === 401) {
          setAuthToken(null);
          setUser(null);
        }
        setAuthLoading(false);
      });
    } else {
      setAuthLoading(false);
    }

    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    window.localStorage.setItem("ssp-theme", theme);
  }, [theme]);

  const setAuthSession = (token: string, nextUser: AuthUser, nextWorkspaces?: Workspace[]) => {
    setAuthToken(token);
    setUser(nextUser);
    if (nextWorkspaces && nextWorkspaces.length > 0) {
      setWorkspaces(nextWorkspaces);
      setWorkspace(nextWorkspaces[0]);
    }
  };

  const logout = async () => {
    await backendApi.logout().catch(() => null);
    setAuthToken(null);
    setUser(null);
    setWorkspaces(WORKSPACES);
    setWorkspace(WORKSPACES[0]);
  };

  const spawnGlowRing = (x: number, y: number, endRadius: number, nextTheme: "dark" | "light") => {
    const ring = document.createElement("div");
    const size = endRadius * 2;
    const glowColor =
      nextTheme === "light"
        ? "rgba(245, 158, 11, 0.55)"
        : "rgba(6, 182, 212, 0.65)";

    ring.style.position = "fixed";
    ring.style.left = `${x - endRadius}px`;
    ring.style.top = `${y - endRadius}px`;
    ring.style.width = `${size}px`;
    ring.style.height = `${size}px`;
    ring.style.borderRadius = "9999px";
    ring.style.pointerEvents = "none";
    ring.style.zIndex = "99999";
    ring.style.border = `2px solid ${glowColor}`;
    ring.style.boxShadow = `0 0 42px 8px ${glowColor}, inset 0 0 36px 4px ${glowColor}`;
    ring.style.willChange = "transform, opacity";

    document.body.appendChild(ring);

    const anim = ring.animate(
      [
        { transform: "scale(0.01)", opacity: 0.95 },
        { transform: "scale(0.62)", opacity: 0.55, offset: 0.55 },
        { transform: "scale(1.04)", opacity: 0 },
      ],
      {
        duration: 1080,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "forwards",
      }
    );

    anim.onfinish = () => ring.remove();
  };

  const toggleTheme = () => {
    const nextTheme: "dark" | "light" = theme === "dark" ? "light" : "dark";
    const doc = document as ViewTransitionDoc;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (doc.startViewTransition && !prefersReduced) {
      const x = lastClickPos.current?.x ?? window.innerWidth - 48;
      const y = lastClickPos.current?.y ?? 32;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          setTheme(nextTheme);
        });
        document.documentElement.classList.toggle("dark", nextTheme === "dark");
      });

      transition.ready.then(() => {
        spawnGlowRing(x, y, endRadius, nextTheme);

        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
            filter: ["brightness(1.12)", "brightness(1)"],
          },
          {
            duration: 1050,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );

        document.documentElement.animate(
          {
            transform: ["scale(1)", "scale(0.985)"],
            opacity: [1, 0.85],
          },
          {
            duration: 1050,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            pseudoElement: "::view-transition-old(root)",
          }
        );
      });
      return;
    }

    const root = document.documentElement;
    root.classList.add("theme-transitioning");
    setTheme(nextTheme);
    window.setTimeout(() => {
      root.classList.remove("theme-transitioning");
    }, 650);
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        workspace,
        setWorkspace,
        workspaces,
        user,
        authLoading,
        setAuthSession,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
