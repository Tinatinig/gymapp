import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav, Tiles, TopList } from "@/components/admin-bits";
import { DayChart } from "@/components/day-chart";
import { PageHead } from "@/components/ui";
import { adminViewer } from "@/lib/admin";
import { LANG_NAMES, locale, translator } from "@/lib/i18n";
import { RANGES, traffic } from "@/lib/traffic";
import type { Lang } from "@/lib/types";
import type { Top } from "@/lib/visits";

export const metadata: Metadata = { robots: { index: false } };
/** Always the current visits, so nothing here can be prepared in advance. */
export const instant = false;

export default async function Page({ params, searchParams }: PageProps<"/[lang]/admin/traffic">) {
  const lang = (await params).lang as Lang, t = translator(lang);
  await adminViewer(lang);
  const asked = Number((await searchParams).days), range = RANGES.find((d) => d === asked) ?? 7;
  const { now, before, days, online } = await traffic(range), countries = new Intl.DisplayNames(locale(lang), { type: "region" });
  const number = new Intl.NumberFormat(locale(lang), { maximumFractionDigits: 1 }), length = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
  const tile = (label: string, value: string, old: string) => ({ label, value, hint: before.views ? t("aBefore", { n: old }) : undefined });
  const list = (top: Top, name: (n: string) => string = (n) => n || t("aUnknown")) => top.map((x) => ({ name: name(x.name), n: x.visitors }));
  return (
    <>
      <AdminNav lang={lang} on="traffic" />
      <PageHead title={t("aTraffic")} text={t("aTrafficText")} />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label={t("aPeriod")} className="flex gap-2">{RANGES.map((d) => <Link key={d} href={`/${lang}/admin/traffic?days=${d}`} aria-current={d === range ? "page" : undefined} className={`btn-quiet ${d === range ? "bg-blush! text-rose-deep" : ""}`}>{t("aDays", { n: d })}</Link>)}</nav>
        <p className="text-sm"><span className="font-semibold tabular-nums">{t("aOnline")}: {online}</span> <span className="text-muted">({t("aOnlineHint").toLowerCase()})</span></p>
      </div>
      <Tiles items={[
        tile(t("aVisitors"), number.format(now.visitors), number.format(before.visitors)), tile(t("aVisits"), number.format(now.visits), number.format(before.visits)), tile(t("aViews"), number.format(now.views), number.format(before.views)),
        tile(t("aPerVisit"), number.format(now.perVisit), number.format(before.perVisit)), tile(t("aBounce"), `${Math.round(now.bounce)}%`, `${Math.round(before.bounce)}%`), tile(t("aLength"), length(now.seconds), length(before.seconds)),
      ]} />
      <DayChart title={t("aPerDay")} unit={t("aVisitors")} data={days.map((d) => ({ date: d.date, n: d.visitors }))} />
      <div className="grid gap-5 md:grid-cols-2">
        <TopList title={t("aTopPages")} items={list(now.pages, (n) => (n === "/" ? t("today") : n))} empty={t("aNoVisits")} />
        <TopList title={t("aSources")} items={list(now.sources, (n) => n || t("aDirect"))} empty={t("aNoVisits")} />
        <TopList title={t("aCountries")} items={list(now.countries, (n) => (n ? countries.of(n) ?? n : t("aUnknown")))} empty={t("aNoVisits")} />
        <TopList title={t("aSystems")} items={list(now.systems)} empty={t("aNoVisits")} />
        <TopList title={t("aBrowsers")} items={list(now.browsers)} empty={t("aNoVisits")} />
        <TopList title={`${t("aLangs")} (${t("aSignedIn", { n: now.members }).toLowerCase()})`} items={list(now.langs, (n) => LANG_NAMES[n as Lang])} empty={t("aNoVisits")} />
      </div>
    </>
  );
}
