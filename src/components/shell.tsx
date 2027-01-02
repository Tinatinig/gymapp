"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { APP_NAME, LANG_NAMES, LANGS } from "@/lib/i18n";
import { withArrival } from "@/lib/arrival";
import { useSession } from "@/lib/auth-client";
import { LEGAL } from "@/lib/legal-pages";
import { useApp } from "./context";
import { Flag } from "./flag";
import { SignOut } from "./sign-out";
import { ThemeButton } from "./theme";
import { Icon } from "./ui";
import { Waves } from "./waves";

const TABS = [["today", ""], ["workouts", "/workouts"], ["meals", "/meals"], ["cycle", "/cycle"], ["progress", "/progress"]] as const;

function Tabs() {
  const { lang, t } = useApp();
  const path = usePathname().slice(3);
  // During a workout or the first questions the bottom bar would only invite accidental taps.
  const focused = path === "/onboarding" || path.endsWith("/play");
  // One marker slides to the open tab: behind the whole tab on wide screens, behind its icon on phones.
  const box = useRef<HTMLDivElement>(null), [mark, setMark] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const o = new ResizeObserver(() => {
      const tab = el.querySelector<HTMLElement>("[aria-current]"), icon = tab?.querySelector<HTMLElement>("[data-icon]");
      const a = (icon?.offsetWidth ? icon : tab)?.getBoundingClientRect(), b = el.getBoundingClientRect();
      setMark(a?.width ? { x: a.x - b.x, y: a.y - b.y, width: a.width, height: a.height } : null);
    });
    o.observe(el);
    return () => o.disconnect();
  }, [path]);
  return (
    <nav aria-label={t("menu")} className={`${focused ? "max-md:hidden" : ""} fixed inset-x-0 bottom-0 z-20 glass border-t border-line pb-[env(safe-area-inset-bottom)] md:static md:border-0 md:pb-0`}>
      <div ref={box} className="relative isolate mx-auto max-w-lg">
      {mark && <span aria-hidden="true" className="absolute top-0 left-0 -z-10 rounded-full bg-blush transition-[translate,width] duration-500 ease-[cubic-bezier(.3,1.25,.4,1)] motion-reduce:transition-none md:bg-rose" style={{ translate: `${mark.x}px ${mark.y}px`, width: mark.width, height: mark.height }} />}
      <ul className="flex justify-between px-1 md:gap-1 md:px-0">
        {TABS.map(([key, href]) => {
          const on = href ? path.startsWith(href) || (key === "workouts" && /^\/(programs|plan|personal|challenges|mama)/.test(path)) : path === "" || path === "/";
          return (
            <li key={key} className="min-w-0 flex-1 md:flex-none">
              <Link prefetch href={`/${lang}${href}`} aria-current={on ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-[.69rem] min-[360px]:text-xs font-medium transition-colors duration-300 md:min-h-11 md:rounded-full md:px-2.5 md:text-[.95rem] lg:px-4.5 ${on ? `font-semibold text-rose md:text-on ${mark ? "" : "md:bg-rose"}` : "text-ink/75 hover:text-ink md:text-ink md:hover:bg-blush/70"}`}>
                <span data-icon className={`rounded-full px-4 py-0.5 md:hidden ${on && !mark ? "bg-blush" : ""}`}><Icon name={key} /></span>{t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
      </div>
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
            onClick={(e) => { document.cookie = `lang=${l};path=/;max-age=31536000;samesite=lax`; e.currentTarget.href = withArrival(`/${l}${rest}`); }}>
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
  if (data) return null; // her account is behind her initial
  return (
    <Link href={`/${lang}/sign-in`} className={`flex min-h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm font-semibold text-rose transition-colors hover:text-rose-deep lg:bg-rose lg:px-4 lg:text-on lg:hover:bg-rose-deep lg:hover:text-on ${isPending ? "invisible" : ""}`}>
      <span className="lg:hidden"><Icon name="account" /></span><span className="sr-only lg:not-sr-only">{t("signIn")}</span>
    </Link>
  );
}

/** Settings for a guest. Once she is signed in: her initial, with her account and signing out one tap away. */
function Profile() {
  const { lang, t } = useApp();
  const user = useSession().data?.user;
  const look = "group grid size-11 place-items-center rounded-full text-muted hover:text-ink md:text-ink";
  if (!user) return <Link href={`/${lang}/settings`} aria-label={t("sLink")} className={look}><Icon name="settings" /></Link>;
  const item = "flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-left font-medium transition-colors hover:bg-blush";
  const close = () => document.getElementById("account-menu")?.hidePopover();
  return <>
    <button type="button" popoverTarget="account-menu" aria-label={t("account")} className={look}><span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-plum font-bold text-white dark:bg-rose dark:text-on transition-transform group-hover:scale-105 md:size-10">{[...(user.name || user.email)][0].toUpperCase()}</span></button>
    <div id="account-menu" popover="auto" className="lang-menu w-72 max-w-[calc(100vw-2rem)]">
      <p className="border-b border-line px-3 pt-2 pb-3"><span className="block truncate font-semibold">{user.name || user.email}</span>{user.name && <span className="block truncate text-sm text-muted">{user.email}</span>}</p>
      <div className="grid pt-1.5">
        <Link href={`/${lang}/settings`} onClick={close} className={item}><Icon name="settings" />{t("sLink")}</Link>
        <Link href={`/${lang}/premium`} onClick={close} className={item}><Icon name="star" />{t("premium")}</Link>
        <SignOut userId={user.id} className={`${item} text-rose-deep disabled:opacity-60`} />
      </div>
    </div>
  </>;
}

/** Only the admin sees it. */
function AdminLink() {
  const { lang, t } = useApp();
  const { data } = useSession(), on = usePathname().slice(3).startsWith("/admin");
  if (!data?.user.admin) return null;
  return <Link href={`/${lang}/admin`} aria-current={on ? "page" : undefined} title={t("aAdmin")} className={`flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-medium transition-colors lg:px-3 ${on ? "bg-blush font-semibold text-rose-deep" : "text-muted hover:text-ink md:text-ink md:hover:bg-blush/70"}`}><Icon name="admin" size={20} /><span className="sr-only lg:not-sr-only">{t("aAdmin")}</span></Link>;
}

function Footer() {
  const { lang, t } = useApp();
  const path = usePathname().slice(3);
  if (path === "/onboarding" || path.endsWith("/play")) return null;
  // On phones the menu, and on a workout page also the start bar, cover the end of the page. A workout page that Next keeps hidden does not count.
  return (
    <footer className="mx-auto max-w-5xl px-4 pb-24 max-md:[body:has([data-start-bar]:not([style*='none'],[style*='none']_*))_&]:pb-44 md:pb-10">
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
      <header className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3 md:sticky md:top-3 md:z-20 md:mt-3 topbar md:max-lg:gap-1 md:grid md:w-[calc(100%-1.5rem)] md:grid-cols-[1fr_auto_1fr] md:rounded-full md:py-2 md:pr-2.5 md:pl-3">
        <Link href={`/${lang}`} className="display mr-auto flex min-h-11 items-center gap-2 lg:gap-2.5 text-[clamp(1.2rem,6.6vw,1.7rem)] text-rose md:text-[1.3rem] lg:text-[1.55rem]">
          {/* An F that is also a woman stretching. The same drawing is in public/icon.svg. */}
          <span aria-hidden="true" className="hidden size-8 shrink-0 rounded-[.55rem] bg-rose text-on min-[360px]:block md:hidden lg:block lg:size-10 lg:rounded-xl"><svg viewBox="0 0 48 48" fill="currentColor"><path d="M12 41V20A13 13 0 0 1 25 7H36V7.5A9.5 9.5 0 0 1 26.5 17H25A3 3 0 0 0 22 20V31.5A9.5 9.5 0 0 1 12.5 41ZM30.5 20A5.5 5.5 0 1 0 30.5 31A5.5 5.5 0 1 0 30.5 20Z" /></svg></span>{APP_NAME}</Link>
        <Suspense><Tabs /></Suspense>
        <div className="ml-auto flex items-center">
          <Suspense><AdminLink /></Suspense>
          <div className="flex items-center rounded-full md:mx-1.5 md:bg-blush/50 md:px-0.5 md:*:text-ink"><Suspense><LangMenu /></Suspense><ThemeButton /></div>
          <AccountLink />
          <Profile />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-4 pb-12 md:pt-8 md:pb-16">{children}</main>
      <Suspense><Footer /></Suspense>
    </>
  );
}
