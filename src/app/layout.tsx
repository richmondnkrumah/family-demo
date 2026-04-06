import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { THEME } from "@/constants/theme";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Family Image Generator",
  description: "Generate family photos with mock GPU endpoint",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      style={{
        '--background': THEME.background,
        '--foreground': THEME.foreground,
        '--surface': THEME.surface,
        '--surface-hover': THEME.surfaceHover,
        '--border': THEME.border,
        '--accent': THEME.accent,
        '--accent-hover': THEME.accentHover,
        '--danger': THEME.danger,
        '--danger-hover': THEME.dangerHover,
      } as React.CSSProperties}
    >
      <body className="min-h-full flex flex-col font-sans bg-[var(--background)] text-[var(--foreground)]">{children}</body>
    </html>
  );
}
