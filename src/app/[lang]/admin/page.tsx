import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminSwitch } from "@/components/admin-switch";
import { AutoRefresh } from "@/components/auto-refresh";
import { PlanEditor } from "@/components/plan-editor";
import { Icon, PageHead } from "@/components/ui";
import { getViewer } from "@/lib/admin";
import { listUsers, PAGE, SHOW } from "@/lib/admin-data";
import { locale, translator, type Key } from "@/lib/i18n";
import { countOpen } from "@/lib/messages";
import type { Lang } from "@/lib/types";

export const metadata: Metadata = { robots: { index: false } };
/** Always the current users, so nothing here can be prepared in advance. */
export const instant = false;
const LABEL = { all: "all", asked: "aAsked", premium: "premium", free: "aFree", new: "aNew", admins: "aAdmins" } as const satisfies Record<(typeof SHOW)[number], Key>;
const COLS = "md:grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.5fr)_minmax(0,1.4fr)_minmax(0,1.2fr)_minmax(0,1.2fr)] md:items-center md:gap-4";
/** On phones every value carries its label. On wide screens the header row shows it. */
const Cell = ({ label, sub, children }: { label: string; sub?: string; children: ReactNode }) => (
  <div className="min-w-0 text-sm wrap-anywhere"><dt className="text-muted md:sr-only">{label}</dt><dd>{children}{sub && <span className="block text-muted">{sub}</span>}</dd></div>
);

export default async function Page({ params, searchParams }: PageProps<"/[lang]/admin">) {
  const lang = (await params).lang as Lang, t = translator(lang), viewer = await getViewer();
  if (!viewer) redirect(`/${lang}/sign-in`);
  if (!viewer.admin) notFound();
  const p = await searchParams, q = typeof p.q === "string" ? p.q.trim() : "", oldest = p.sort === "oldest";
  const show = SHOW.find((s) => s === p.show) ?? "all", page = Math.min(100_000, Math.max(1, Math.floor(Number(p.page)) || 1));
  const [{ counts, rows }, open] = await Promise.all([listUsers({ q, show, page, oldest }), countOpen()]), last = Math.max(1, Math.ceil(counts[show] / PAGE));
  const href = (to: { show?: string; page?: number; oldest?: boolean }) => {
    const s = to.show ?? show, n = to.page ?? 1;
    return `/${lang}/admin?${new URLSearchParams({ ...(q && { q }), ...(s !== "all" && { show: s }), ...((to.oldest ?? oldest) && { sort: "oldest" }), ...(n > 1 && { page: String(n) }) })}`;
  };
  // Georgian time, wherever the server runs.
  const day = new Intl.DateTimeFormat(locale(lang), { dateStyle: "medium", timeZone: "Asia/Tbilisi" }), clock = new Intl.DateTimeFormat(locale(lang), { timeStyle: "short", timeZone: "Asia/Tbilisi" });
  const countries = new Intl.DisplayNames(locale(lang), { type: "region" });
  return (
    <>
      <AutoRefresh />
      <div className="flex flex-wrap items-start justify-between gap-x-6"><PageHead title={t("aUsers")} /><div className="mb-5 flex flex-wrap gap-2"><Link href={`/${lang}/admin/photos`} className="btn-quiet">{t("aPhotos")}</Link><Link href={`/${lang}/admin/messages`} className="btn-quiet">{t("aMessages")}{open > 0 && <span className="rounded-full bg-rose px-2 text-sm text-on tabular-nums">{open}</span>}</Link></div></div>
      <nav aria-label={t("aUsers")} className="mb-5 flex overflow-x-auto border-b border-line">
        {SHOW.map((s) => <Link key={s} href={href({ show: s })} aria-current={s === show ? "page" : undefined} className={`-mb-px flex min-h-11 items-center gap-2 border-b-2 px-3 whitespace-nowrap sm:px-4 ${s === show ? "border-rose font-semibold text-rose" : "border-transparent text-muted hover:text-ink"}`}>{t(LABEL[s])}<span className="text-sm tabular-nums">{counts[s]}</span></Link>)}
      </nav>
      <Form action={`/${lang}/admin`} className="mb-5 flex gap-2">
        {show !== "all" && <input type="hidden" name="show" value={show} />}{oldest && <input type="hidden" name="sort" value="oldest" />}
        <input key={q} className="input sm:max-w-sm" type="search" name="q" defaultValue={q} placeholder={t("aFind")} aria-label={t("aFind")} /><button className="btn">{t("aSearch")}</button>
      </Form>
      <div className="card py-0!">
        <div className={`hidden border-b border-line py-2 text-sm text-muted ${COLS}`}>
          <span aria-hidden="true">{t("aUser")}</span><span aria-hidden="true">{t("aPlan")}</span><span aria-hidden="true">{t("aFrom")}</span>
          <Link href={href({ oldest: !oldest })} aria-label={`${t("aJoined")}: ${t(oldest ? "aOldest" : "aNewest")}`} className="flex min-h-11 items-center gap-1 font-semibold text-ink">{t("aJoined")}<span className={oldest ? "rotate-180" : ""}><Icon name="down" size={16} /></span></Link>
          <span aria-hidden="true">{t("aSeen")}</span>
        </div>
        <Link href={href({ oldest: !oldest })} className="flex min-h-12 items-center gap-1 border-b border-line text-sm font-semibold md:hidden">{t(oldest ? "aOldest" : "aNewest")}<span className={oldest ? "rotate-180" : ""}><Icon name="down" size={16} /></span></Link>
        {rows.length ? <ul className="divide-y divide-line">{rows.map((u) => (
          <li key={u.id} className={`py-4 ${COLS}`}>
            <div className="flex min-w-0 items-center gap-3">
              <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-blush font-semibold text-rose-deep">{[...(u.name || u.email)][0].toUpperCase()}</span>
              <div className="min-w-0"><p className="font-semibold wrap-anywhere">{u.name || u.email}{u.isNew && <span className="tag ml-2">{t("aNew")}</span>}{u.role && <span className="tag ml-2">{t(u.role === "owner" ? "aOwner" : "aAdmin")}</span>}</p>
                <a href={`mailto:${u.email}`} className="block py-1 text-sm text-rose wrap-anywhere hover:underline">{u.email}</a>
                {viewer.admin === "owner" && u.role !== "owner" && <AdminSwitch id={u.id} name={u.name || u.email} on={!!u.role} verified={u.emailVerified} />}</div>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 pl-14 md:contents">
              <Cell label={t("aPlan")}><PlanEditor id={u.id} name={u.name || u.email} plan={u.plan} challenges={u.challenges} /></Cell>
              <Cell label={t("aFrom")} sub={u.signupDevice}>{[u.signupCity, u.signupCountry && countries.of(u.signupCountry)].filter(Boolean).join(", ") || t("aUnknown")}</Cell>
              <Cell label={t("aJoined")} sub={`${clock.format(u.createdAt)}, ${u.google ? "Google" : t("email").toLowerCase()}`}>{day.format(u.createdAt)}</Cell>
              <Cell label={t("aSeen")} sub={u.seen && clock.format(u.seen)}>{u.seen ? day.format(u.seen) : t("aSignedOut")}</Cell>
            </dl>
          </li>))}</ul> : <p className="py-10 text-center text-muted">{t(show === "premium" && !q ? "aNoPremium" : "aNobody")}</p>}
      </div>
      {last > 1 && <nav aria-label={t("aPages")} className="mt-5 flex items-center justify-end gap-3">{page > 1 && <Link className="btn-quiet" href={href({ page: page - 1 })}>{t("back")}</Link>}<span className="text-sm text-muted tabular-nums">{page} / {last}</span>{page < last && <Link className="btn-quiet" href={href({ page: page + 1 })}>{t("next")}</Link>}</nav>}
    </>
  );
}
