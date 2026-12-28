import type { Metadata, Viewport } from "next";
import { Google_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccountSync } from "@/components/account-sync";
import { AppContext } from "@/components/context";
import { PushSync } from "@/components/push-sync";
import { Shell } from "@/components/shell";
import { VisitCount } from "@/components/visit-count";
import { openToAll } from "@/lib/content";
import { APP_NAME, isLang, LANGS, translator } from "@/lib/i18n";
import { themeScript } from "@/lib/theme";
import "../globals.css";

const sans = Google_Sans({ subsets: ["georgian", "latin"], variable: "--font-google-sans", adjustFontFallback: false });

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#fdf8fc", viewportFit: "cover" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = translator(lang);
  return {
    title: { default: `${APP_NAME}: ${t("tagline")}`, template: `%s | ${APP_NAME}` }, description: t("welcomeText"),
    appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" }, icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/icon.svg", type: "image/svg+xml" }], apple: "/icon-192.png" },
  };
}

export default async function Layout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} className={`${sans.variable} antialiased`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <AppContext lang={lang} unlocked={openToAll()}>
          <Shell>{children}</Shell>
          <PushSync />
          <AccountSync />
          <Suspense><VisitCount /></Suspense>
        </AppContext>
      </body>
    </html>
  );
}
