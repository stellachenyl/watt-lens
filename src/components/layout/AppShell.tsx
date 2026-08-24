"use client";

import { RealtimeProvider } from "@/hooks/useRealtime";
import { ToastProvider } from "@/components/ui/Toast";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { StatusBar } from "./StatusBar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <RealtimeProvider>
        <div className="flex h-screen flex-col overflow-hidden">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-base"
          >
            Skip to main content
          </a>
          <Header />
          <div className="flex min-h-0 flex-1">
            <Sidebar />
            <main id="main-content" className="min-w-0 flex-1 overflow-y-auto p-6" tabIndex={-1}>
              {children}
            </main>
          </div>
          <StatusBar />
        </div>
      </RealtimeProvider>
    </ToastProvider>
  );
}
