import type { Metadata } from "next";
import "./globals.css";
import { ProofrProvider } from "@/context/ProofrContext";

export const metadata: Metadata = {
  title: "Proofr — Founder Relevance & Outreach",
  description:
    "Match your background against startup founders with verifiable evidence and send personalized outreach.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-screen flex flex-col bg-surface-dim text-text-primary font-body">
        <ProofrProvider>{children}</ProofrProvider>
      </body>
    </html>
  );
}
