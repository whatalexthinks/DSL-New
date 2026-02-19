import type { Metadata } from "next";
import "./globals.css";
import ScrollSnapManager from "@/components/ScrollSnapManager";
import CustomCursor from "@/components/CustomCursor";

export const metadata: Metadata = {
  title: "Digital Studio Labs | Custom Software, AI & Automation",
  description: "We build custom software, AI systems, and automation for forward-thinking organizations. Rigorous methodology, measurable outcomes, production-grade delivery.",
  keywords: ["custom software development", "AI systems", "machine learning", "automation", "computer vision", "Digital Studio Labs"],
  authors: [{ name: "Digital Studio Labs" }],
  openGraph: {
    title: "Digital Studio Labs | Custom Software, AI & Automation",
    description: "We build custom software, AI systems, and automation for forward-thinking organizations. Rigorous methodology, measurable outcomes.",
    url: "https://dsl-new-site.vercel.app",
    siteName: "Digital Studio Labs",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Studio Labs | Custom Software, AI & Automation",
    description: "We build custom software, AI systems, and automation for forward-thinking organizations.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#F8F9FA] text-[#4A90E2] cursor-auto" style={{
        fontFamily: '"Helvetica Neue", Arial, sans-serif'
      }}>
        <CustomCursor />
        <ScrollSnapManager />
        {children}
      </body>
    </html>
  );
}
