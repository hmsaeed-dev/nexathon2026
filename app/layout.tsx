import type { Metadata } from "next";
import { JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const grotesque = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesque",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PulseGram · For You?! — Nexathon 2026",
  description:
    "Instagram-inspired adaptive editorial feed built on Microsoft MIND, deterministic diversity ranking, Azure SQL, and Gemini.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${grotesque.variable} ${jetbrains.variable}`}>
      <body className="min-h-dvh bg-[#F5F4F6] font-sans text-[#16181A] antialiased">
        {children}
      </body>
    </html>
  );
}
