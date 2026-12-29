import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LocaleProvider } from "@/lib/i18n/context";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI CyberChef — Local Data Transformation Workbench",
  description:
    "Describe any data transformation in English or Turkish. AI plans the recipe chain; your browser executes every step locally with zero raw payload exfiltration.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} dark`}>
      <body className="font-sans bg-[#090a0c] text-[#f4f5f7]">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
