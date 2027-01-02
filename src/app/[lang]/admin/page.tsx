import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell, Panel, TopList } from "@/components/admin-bits";
import { AutoRefresh } from "@/components/auto-refresh";
import { TrafficChart } from "@/components/traffic-chart";
import { Icon } from "@/components/ui";
import { adminViewer } from "@/lib/admin";
import { growth, newestUsers } from "@/lib/admin-stats";
import { locale, translator } from "@/lib/i18n";
import { partsOf } from "@/lib/site-parts";
import { countOpen } from "@/lib/messages";
import { traffic } from "@/lib/traffic";
import type { Lang } from "@/lib/types";

export const metadata: Metadata = { robots: { index: false } };
/** Always the current numbers, so nothing here can be prepared in advance. */
export const instant = false;

export default async function Page({ params }: PageProps<"/[lang]/admin">) {
  const lang = (await params).lang as Lang, t = translator(lang), base = `/${lang}/admin`;
  await adminViewer(lang);
  const [data, g, newest, open] = await Promise.all([traffic(7), growth(7), newestUsers(6), countOpen()]);
  const today = data.days.at(-1)!, day = new Intl.DateTimeFormat(locale(lang), { dateStyle: "medium", timeZone: "Asia/Tbilisi" });
  const waiting = [{ label: t("aWaiting"), n: g.requests, href: "/users?show=asked" }, { label: t("aUnanswered"), n: open, href: "/messages" }, { label: t("aEnding"), n: g.ending, href: "/users?show=premium&sort=until&up=1" }].filter((w) => w.n > 0);
  const more = (href: string) => <Link href={`${base}${href}`} className="text-sm font-semibold text-rose hover:underline">{t("aSeeAll")}</Link>;
  return (
    <AdminShell on="overview" title={t("aOverview")} aside={<p className="text-sm text-muted"><span className="font-semibold text-ink tabular-nums">{t("aOnline")}: {data.online}</span>, {t("aVisitorsToday").toLowerCase()}: <span className="font-semibold text-ink tabular-nums">{today.visitors}</span></p>}>
      <AutoRefresh />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem] xl:grid-rows-[auto_1fr]">
        <Panel title={t("aAttention")} className="xl:col-start-2">
          {waiting.length ? <ul className="-mx-2">{waiting.map((w) => <li key={w.href}><Link href={`${base}${w.href}`} className="flex min-h-12 items-center gap-3 rounded-xl px-2 hover:bg-blush/50"><span className="grid h-7 min-w-7 place-items-center rounded-full bg-rose px-2 text-sm font-semibold text-on tabular-nums">{w.n}</span><span className="flex-1">{w.label}</span><Icon name="forward" size={18} /></Link></li>)}</ul>
            : <p className="flex items-center gap-2 text-muted"><Icon name="check" size={18} />{t("aAllDone")}</p>}
        </Panel>
        <div className="min-w-0 xl:col-start-1 xl:row-span-2 xl:row-start-1">
          <div className="mb-3 flex items-center justify-between gap-4"><h2 className="font-semibold">{t("aLastDays")}</h2>{more("/stats")}</div>
          <TrafficChart lang={lang} data={data} accounts={g} />
          <section className="panel overflow-hidden"><div className="flex items-center justify-between gap-4 px-5 pt-4 pb-1"><h2 className="font-semibold">{t("aNewUsers")}</h2>{more("/users")}</div>
            <table className="data-table"><thead><tr><th scope="col">{t("aUser")}</th><th scope="col">{t("stSource")}</th><th scope="col" className="text-right!">{t("aJoined")}</th></tr></thead>
              <tbody>{newest.map((u) => <tr key={u.email}><td className="wrap-anywhere"><span className="font-semibold">{u.name || u.email}</span>{u.name && <span className="block text-sm text-muted">{u.email}</span>}</td><td className={u.source ? "" : "text-muted"}>{u.source || t(u.source === undefined ? "aUnknown" : "aDirect")}</td><td className="text-right whitespace-nowrap text-muted tabular-nums">{day.format(u.createdAt)}</td></tr>)}</tbody></table></section>
        </div>
        <div className="grid min-w-0 gap-5 md:max-xl:grid-cols-2 xl:col-start-2">
          <TopList title={t("aSources")} items={data.now.sources.slice(0, 5).map((x) => ({ name: x.name || t("aDirect"), n: x.visitors }))} empty={t("aNoVisits")} />
          <TopList title={t("stUse")} items={partsOf(data.now.parts, t).slice(0, 5)} empty={t("aNoVisits")} />
        </div>
      </div>
    </AdminShell>
  );
}
