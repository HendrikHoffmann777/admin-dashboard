import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Close CRM Dashboard",
  description: "Live-Metriken aus Close CRM",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body className="min-h-screen bg-[#0a0f1e] text-gray-100 antialiased">
        {children}
      </body>
    </html>
  );
}
