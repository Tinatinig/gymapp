import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { AdminShell, Filters, SortHead } from "@/components/admin-bits";
import { AdminSwitch } from "@/components/admin-switch";
import { AutoRefresh } from "@/components/auto-refresh";
import { PlanEditor, PlanSummary } from "@/components/plan-editor";
import { Icon } from "@/components/ui";
import { adminViewer } from "@/lib/admin";
import { listUsers, PAGE, SHOW, SORTS } from "@/lib/admin-data";
import { locale, translator, type Key } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export const metadata: Metadata = { robots: { index: false } };
/** Always the current users, so nothing here can be prepared in advance. */
export const instant = false;
const LABEL = { all: "all", asked: "aAsked", premium: "premium", free: "aFree", new: "aNew", admins: "aAdmins" } as const satisfies Record<(typeof SHOW)[number], Key>;

export default async function Page({ params, searchParams }: PageProps<"/[lang]/admin/users">) {
  const lang = (await params).lang as Lang, t = translator(lang), viewer = await adminViewer(lang);
  const p = await searchParams, q = typeof p.q === "string" ? p.q.trim() : "", show = SHOW.find((s) => s === p.show) ?? "all";
  const sort = SORTS.find((s) => s === p.sort) ?? "joined", up = p.up === "1", page = Math.min(100_000, Math.max(1, Math.floor(Number(p.page)) || 1));
  const { counts, rows } = await listUsers({ q, show, page, sort, up }), total = counts[show], last = Math.max(1, Math.ceil(total / PAGE));
  const href = (to: { q?: string; show?: string; page?: number; sort?: string; up?: boolean }) => {
    const n = { q, show, sort, up, page: 1, ...to };
    return `/${lang}/admin/users?${new URLSearchParams({ ...(n.q && { q: n.q }), ...(n.show !== "all" && { show: n.show }), ...(n.sort !== "joined" && { sort: n.sort }), ...(n.up && { up: "1" }), ...(n.page > 1 && { page: String(n.page) }) })}`;
  };
  // Names start with A, dates with the latest. A second press turns the order around.
  const head = (key: (typeof SORTS)[number], label: string) => <SortHead label={label} on={sort === key} up={up} href={href({ sort: key, up: sort === key ? !up : key === "name" })} />;
  // Georgian time, wherever the server runs.
  const day = new Intl.DateTimeFormat(locale(lang), { dateStyle: "medium", timeZone: "Asia/Tbilisi" }), clock = new Intl.DateTimeFormat(locale(lang), { timeStyle: "short", timeZone: "Asia/Tbilisi" });
  const countries = new Intl.DisplayNames(locale(lang), { type: "region" }), sub = "block text-sm text-muted";
  return (
    <AdminShell on="users" title={t("aUsers")}>
      <AutoRefresh />
      <div className="panel overflow-hidden">
        <Filters label={t("aUsers")} items={SHOW.map((s) => ({ key: s, label: t(LABEL[s]), n: counts[s], href: href({ show: s }), on: s === show }))} />
        <Form action={`/${lang}/admin/users`} className="flex flex-wrap items-center gap-2 border-b border-line p-3">
          {show !== "all" && <input type="hidden" name="show" value={show} />}{sort !== "joined" && <input type="hidden" name="sort" value={sort} />}{up && <input type="hidden" name="up" value="1" />}
          <input key={q} className="input min-w-0 flex-1 sm:max-w-sm" type="search" name="q" defaultValue={q} placeholder={t("aFind")} aria-label={t("aFind")} /><button className="btn-quiet"><Icon name="search" size={18} /><span className="max-sm:sr-only">{t("aSearch")}</span></button>
          {q && <Link href={href({ q: "" })} className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-rose hover:underline">{t("aClear")}</Link>}
        </Form>
        {rows.length ? <div className="overflow-x-auto"><table className="data-table stack">
          <thead><tr>{head("name", t("aUser"))}{head("until", t("aPlan"))}<th scope="col" className="lg:max-xl:hidden">{t("aFrom")}</th>{head("joined", t("aJoined"))}{head("seen", t("aSeen"))}<th scope="col"><span className="sr-only">{t("aActions")}</span></th></tr></thead>
          <tbody>{rows.map((u) => { const name = u.name || u.email; return (
            <tr key={u.id}>
              <td className="wide"><div className="flex min-w-0 items-center gap-3"><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-blush text-sm font-semibold text-rose-deep">{[...name][0].toUpperCase()}</span>
                <div className="min-w-0 lg:min-w-48"><p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold wrap-anywhere">{name}{u.role && <span className="tag">{t(u.role === "owner" ? "aOwner" : "aAdmin")}</span>}{u.isNew && <span className="tag">{t("aNew")}</span>}</p><a href={`mailto:${u.email}`} className="text-sm text-muted wrap-anywhere hover:text-rose hover:underline">{u.email}</a></div></div></td>
              <td data-label={t("aPlan")}><PlanSummary plan={u.plan} mama={u.mama} challenges={u.challenges} /></td>
              <td data-label={t("aFrom")} className="lg:max-xl:hidden">{[u.signupCity, u.signupCountry && countries.of(u.signupCountry)].filter(Boolean).join(", ") || (u.signupDevice ? "" : <span className="text-muted">{t("aUnknown")}</span>)}{u.signupDevice && <span className={sub}>{u.signupDevice}</span>}{u.source !== undefined && <span className={sub}>{t("stSource")}: {u.source || t("aDirect").toLowerCase()}</span>}</td>
              <td data-label={t("aJoined")} className="lg:whitespace-nowrap">{day.format(u.createdAt)}<span className={sub}>{clock.format(u.createdAt)}, {u.google ? "Google" : t("email").toLowerCase()}</span></td>
              <td data-label={t("aSeen")} className="lg:whitespace-nowrap">{u.seen ? <>{day.format(u.seen)}<span className={sub}>{clock.format(u.seen)}</span></> : <span className="text-muted">{t("aSignedOut")}</span>}</td>
              <td className="wide"><div className="flex flex-wrap gap-2 lg:justify-end 2xl:flex-nowrap"><PlanEditor id={u.id} name={name} plan={u.plan} mama={u.mama} challenges={u.challenges} />{viewer.admin === "owner" && u.role !== "owner" && <AdminSwitch id={u.id} name={name} on={!!u.role} verified={u.emailVerified} />}</div></td>
            </tr>); })}</tbody></table></div> : <p className="px-5 py-12 text-center text-muted">{t(show === "premium" && !q ? "aNoPremium" : "aNobody")}</p>}
        {total > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-2.5 text-sm text-muted"><p className="tabular-nums">{t("aRange", { a: Math.min(total, (page - 1) * PAGE + 1), b: Math.min(total, page * PAGE), n: total })}</p>
          {last > 1 && <nav aria-label={t("aPages")} className="flex items-center gap-2">{page > 1 && <Link className="btn-quiet text-ink" href={href({ page: page - 1 })}>{t("back")}</Link>}{page < last && <Link className="btn-quiet text-ink" href={href({ page: page + 1 })}>{t("next")}</Link>}</nav>}</div>}
      </div>
    </AdminShell>
  );
}
