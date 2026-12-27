import type { Metadata } from "next";
import { Google_Sans } from "next/font/google";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { APP_NAME } from "@/lib/i18n";
import { themeScript } from "@/lib/theme";
import "../globals.css";
const sans = Google_Sans({ subsets: ["georgian", "latin"], variable: "--font-google-sans", adjustFontFallback: false });
export const metadata: Metadata = { title: `${APP_NAME} admin`, robots: { index: false } };
export default function Layout({ children }: LayoutProps<"/admin">) {
  return <html lang="en" className={`${sans.variable} antialiased`} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head><body><main className="mx-auto max-w-4xl px-4 py-8"><Suspense fallback={<Skeleton label="Loading" />}>{children}</Suspense></main></body></html>;
}
