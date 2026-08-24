import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://wattlens.example.com"),
  title: {
    default: "WattLens — Energy Consumption Tracker",
    template: "%s | WattLens",
  },
  description:
    "Real-time monitoring of electricity, gas, compressed air and water consumption across manufacturing plants. Track costs, detect anomalies, and cut carbon emissions.",
  keywords: [
    "energy management",
    "manufacturing",
    "sub-metering",
    "electricity monitoring",
    "compressed air",
    "carbon emissions",
  ],
  manifest: "/manifest.json",
  icons: { icon: "/icons/icon.svg" },
  openGraph: {
    type: "website",
    title: "WattLens — Energy Consumption Tracker",
    description:
      "Utility control room for manufacturing plants: power, gas, compressed air and water in one dashboard.",
    siteName: "WattLens",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F172A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable}`}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
