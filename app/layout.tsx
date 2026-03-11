import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlowBus – Live Bus Tracker",
  description: "Track buses, check crowd levels & plan your journey in real time",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#050505] text-white antialiased">
        {children}
      </body>
    </html>
  );
}
