import type { Metadata, Viewport } from "next";
import { Noto_Sans_Georgian, Noto_Serif_Georgian } from "next/font/google";
import { notFound } from "next/navigation";
import { AccountSync } from "@/components/account-sync";
import { AppContext } from "@/components/context";
import { PushSync } from "@/components/push-sync";
import { Shell } from "@/components/shell";
import { premiumUnlocked } from "@/lib/content";
import { APP_NAME, isLang, LANGS, translator } from "@/lib/i18n";
import "../globals.css";

const sans = Noto_Sans_Georgian({ subsets: ["georgian", "latin"], variable: "--font-noto-sans" });
const serif = Noto_Serif_Georgian({ subsets: ["georgian", "latin"], variable: "--font-noto-serif" });

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#f7f4f2", viewportFit: "cover" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = translator(lang);
  return {
    title: { default: `${APP_NAME}: ${t("tagline")}`, template: `%s | ${APP_NAME}` }, description: t("welcomeText"),
    appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" }, icons: { apple: "/icon-192.png" },
  };
}

export default async function Layout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} className={`${sans.variable} ${serif.variable} antialiased`}>
      <body>
        <AppContext lang={lang} unlocked={premiumUnlocked()}>
          <Shell>{children}</Shell>
          <PushSync />
          <AccountSync />
        </AppContext>
      </body>
    </html>
  );
}
