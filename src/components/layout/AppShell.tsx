"use client";

import { RealtimeProvider } from "@/hooks/useRealtime";
import { ConfigProvider } from "@/hooks/useConfig";
import { AlertsProvider } from "@/hooks/useAlerts";
import { ToastProvider } from "@/components/ui/Toast";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { StatusBar } from "./StatusBar";
import { ConnectionGate } from "./ConnectionGate";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <ConfigProvider>
        <RealtimeProvider>
          <AlertsProvider>
            <div className="flex h-screen flex-col overflow-hidden">
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-base"
              >
                Skip to main content
              </a>
              <Header />
              <ConnectionGate>
                <div className="flex min-h-0 flex-1">
                  <Sidebar />
                  <main id="main-content" className="min-w-0 flex-1 overflow-y-auto p-6" tabIndex={-1}>
                    {children}
                  </main>
                </div>
                <StatusBar />
              </ConnectionGate>
            </div>
          </AlertsProvider>
        </RealtimeProvider>
      </ConfigProvider>
    </ToastProvider>
  );
}
