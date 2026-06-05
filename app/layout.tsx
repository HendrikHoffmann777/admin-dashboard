import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vertriebs-Dashboard",
  description: "Close CRM – Renney & Karib",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="min-h-screen bg-[#f0f4ff] antialiased">{children}</body>
    </html>
  );
}
