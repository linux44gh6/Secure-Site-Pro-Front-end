import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/providers/AppProvider";

export const metadata: Metadata = {
  title: "SecureSitePro — The Complete Website Security & Monitoring Platform",
  description:
    "One platform. Every website. Complete visibility and protection. Security, Uptime, Performance, API Monitoring, Agency Management & AI Insights.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-blue-600/30 selection:text-blue-200">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
