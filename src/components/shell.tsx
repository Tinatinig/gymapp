"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { APP_NAME } from "@/lib/i18n";
import { useSession } from "@/lib/auth-client";
import { useApp } from "./context";
import { Icon } from "./ui";

const TABS = [["today", ""], ["workouts", "/workouts"], ["meals", "/meals"], ["cycle", "/cycle"], ["progress", "/progress"]] as const;

function Tabs() {
  const { lang, t } = useApp();
  const path = usePathname().slice(3);
  // During a workout or the first questions the bottom bar would only invite accidental taps.
  const focused = path === "/onboarding" || path.endsWith("/play");
  return (
    <nav aria-label={t("menu")} className={`${focused ? "max-md:hidden" : ""} fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:static md:border-0 md:bg-transparent md:pb-0`}>
      <ul className="mx-auto flex max-w-lg justify-between px-1 md:gap-1">
        {TABS.map(([key, href]) => {
          const on = href ? path.startsWith(href) || (key === "workouts" && /^\/(programs|plan|personal)/.test(path)) : path === "" || path === "/";
          return (
            <li key={key} className="min-w-0 flex-1 md:flex-none">
              <Link href={`/${lang}${href}`} aria-current={on ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-[.69rem] min-[360px]:text-xs md:min-h-11 md:rounded-full md:px-4 md:text-sm ${on ? "font-semibold text-rose md:bg-blush" : "text-muted hover:text-ink"}`}>
                <span className={`rounded-full px-4 py-0.5 transition-colors md:hidden ${on ? "bg-blush" : ""}`}><Icon name={key} /></span>{t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function LangSwitch() {
  const { lang } = useApp();
  const path = usePathname();
  const other = lang === "ka" ? "en" : "ka";
  return (
    <a href={`/${other}${path.slice(3)}`} hrefLang={other} lang={other} className="grid min-h-11 place-items-center rounded-full px-3 text-sm font-semibold text-muted hover:text-ink"
      onClick={() => { document.cookie = `lang=${other};path=/;max-age=31536000;samesite=lax`; }}>
      {other === "ka" ? "ქართული" : "English"}
    </a>
  );
}

function AccountLink() {
  const { lang, t } = useApp();
  const { data, isPending } = useSession();
  if (data) return null; // the account is in Settings
  return (
    <Link href={`/${lang}/sign-in`} className={`flex min-h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm font-semibold text-rose hover:text-rose-deep ${isPending ? "invisible" : ""}`}>
      <span className="sm:hidden"><Icon name="account" /></span><span className="sr-only sm:not-sr-only">{t("signIn")}</span>
    </Link>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { lang, t } = useApp();
  return (
    <>
      <header className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3">
        <Link href={`/${lang}`} className="display mr-auto py-2 text-[1.7rem] text-rose">{APP_NAME}</Link>
        <Suspense><Tabs /></Suspense>
        <div className="ml-auto flex items-center">
          <Suspense><LangSwitch /></Suspense>
          <AccountLink />
          <Link href={`/${lang}/settings`} aria-label={t("settings")} className="grid size-11 place-items-center rounded-full text-muted hover:text-ink"><Icon name="settings" /></Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-4 pb-28 md:pb-16">{children}</main>
    </>
  );
}
