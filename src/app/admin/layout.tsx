import type { Metadata } from "next";
import { Noto_Sans_Georgian, Noto_Serif_Georgian } from "next/font/google";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { APP_NAME } from "@/lib/i18n";
import "../globals.css";
const sans = Noto_Sans_Georgian({ subsets: ["georgian", "latin"], variable: "--font-noto-sans" });
const serif = Noto_Serif_Georgian({ subsets: ["georgian", "latin"], variable: "--font-noto-serif" });
export const metadata: Metadata = { title: `${APP_NAME} admin`, robots: { index: false } };
export default function Layout({ children }: LayoutProps<"/admin">) {
  return <html lang="en" className={`${sans.variable} ${serif.variable} antialiased`}><body><main className="mx-auto max-w-4xl px-4 py-8"><Suspense fallback={<Skeleton label="Loading" />}>{children}</Suspense></main></body></html>;
}
