"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { APP_NAME, LANG_NAMES, LANGS } from "@/lib/i18n";
import { useSession } from "@/lib/auth-client";
import { LEGAL } from "@/lib/legal-pages";
import { useApp } from "./context";
import { Flag } from "./flag";
import { ThemeButton } from "./theme";
import { Icon } from "./ui";
import { Waves } from "./waves";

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
          const on = href ? path.startsWith(href) || (key === "workouts" && /^\/(programs|plan|personal|challenges)/.test(path)) : path === "" || path === "/";
          return (
            <li key={key} className="min-w-0 flex-1 md:flex-none">
              <Link prefetch href={`/${lang}${href}`} aria-current={on ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-[.69rem] min-[360px]:text-xs md:min-h-11 md:rounded-full md:px-4 md:text-sm ${on ? "font-semibold text-rose md:bg-blush md:text-rose-deep" : "text-muted hover:text-ink"}`}>
                <span className={`rounded-full px-4 py-0.5 transition-colors md:hidden ${on ? "bg-blush" : ""}`}><Icon name={key} /></span>{t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** One link per language to the same page. A full page load, so the document language changes too. */
export function LangLinks({ className = "" }: { className?: string }) {
  const { lang } = useApp();
  const rest = usePathname().slice(3);
  return (
    <ul className={className}>
      {LANGS.map((l) => (
        <li key={l}>
          <a href={`/${l}${rest}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-2xl px-3 hover:bg-blush ${l === lang ? "font-semibold text-rose" : ""}`}
            onClick={() => { document.cookie = `lang=${l};path=/;max-age=31536000;samesite=lax`; }}>
            <Flag lang={l} />{LANG_NAMES[l]}{l === lang && <span className="ml-auto pl-2"><Icon name="check" size={18} /></span>}
          </a>
        </li>
      ))}
    </ul>
  );
}

function LangMenu() {
  const { lang, t } = useApp();
  return (
    <>
      <button type="button" popoverTarget="lang-menu" aria-label={`${t("language")}: ${LANG_NAMES[lang]}`} className="flex min-h-11 min-w-11 items-center justify-center gap-0.5 rounded-full px-2 text-muted hover:text-ink">
        <Flag lang={lang} /><Icon name="down" size={16} />
      </button>
      <div id="lang-menu" popover="auto" className="lang-menu"><LangLinks /></div>
    </>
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

/** Her initial once she is signed in. */
function ProfileLink() {
  const { lang, t } = useApp();
  const user = useSession().data?.user;
  return <Link href={`/${lang}/settings`} aria-label={t("sLink")} className="grid size-11 place-items-center rounded-full text-muted hover:text-ink">{user ? <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-rose text-sm font-bold text-on">{[...(user.name || user.email)][0].toUpperCase()}</span> : <Icon name="settings" />}</Link>;
}

/** Only the admin sees it. */
function AdminLink() {
  const { lang, t } = useApp();
  const { data } = useSession(), on = usePathname().slice(3).startsWith("/admin");
  if (!data?.user.admin) return null;
  return <Link href={`/${lang}/admin`} aria-current={on ? "page" : undefined} className={`flex min-h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm md:px-4 ${on ? "font-semibold text-rose md:bg-blush md:text-rose-deep" : "text-muted hover:text-ink"}`}><span className="md:hidden"><Icon name="admin" /></span><span className="sr-only md:not-sr-only">{t("aAdmin")}</span></Link>;
}

function Footer() {
  const { lang, t } = useApp();
  const path = usePathname().slice(3);
  if (path === "/onboarding" || path.endsWith("/play")) return null;
  // On phones the menu, and on a workout page also the start bar, cover the end of the page.
  return (
    <footer className="mx-auto max-w-5xl px-4 pb-24 max-md:[body:has([data-start-bar])_&]:pb-44 md:pb-10">
      <nav aria-label={t("lgMenu")} className="border-t border-line pt-4"><ul className="flex flex-wrap gap-x-6">
        {LEGAL.map((d) => <li key={d}><Link href={`/${lang}/legal/${d}`} aria-current={path === `/legal/${d}` ? "page" : undefined} className="inline-flex min-h-11 items-center text-sm text-muted hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink">{t(d === "delete-account" ? "deleteAccount" : `lg_${d}`)}</Link></li>)}
        <li><Link href={`/${lang}/contact`} aria-current={path === "/contact" ? "page" : undefined} className="inline-flex min-h-11 items-center text-sm text-muted hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink">{t("contact")}</Link></li>
      </ul></nav>
    </footer>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { lang } = useApp();
  return (
    <>
      <Waves />
      <header className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3 md:sticky md:top-3 md:z-20 md:mt-3 md:rounded-full md:bg-card md:py-1.5 md:pr-3 md:pl-6 md:shadow-[0_.5rem_1.75rem_rgb(61_15_82/.1)]">
        <Link href={`/${lang}`} className="display mr-auto py-2 text-[clamp(1.2rem,6.6vw,1.7rem)] text-rose">{APP_NAME}</Link>
        <Suspense><Tabs /></Suspense>
        <div className="ml-auto flex items-center">
          <Suspense><AdminLink /></Suspense>
          <Suspense><LangMenu /></Suspense>
          <ThemeButton />
          <AccountLink />
          <ProfileLink />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-4 pb-12 md:pt-8 md:pb-16">{children}</main>
      <Suspense><Footer /></Suspense>
    </>
  );
}
