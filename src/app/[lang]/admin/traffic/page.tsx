import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell, TopList } from "@/components/admin-bits";
import { TrafficChart } from "@/components/traffic-chart";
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
  const data = await traffic(range), { now, online } = data, countries = new Intl.DisplayNames(locale(lang), { type: "region" });
  const list = (top: Top, name: (n: string) => string = (n) => n || t("aUnknown")) => top.map((x) => ({ name: name(x.name), n: x.visitors }));
  return (
    <AdminShell on="traffic" title={t("aTraffic")} text={t("aTrafficText")}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label={t("aPeriod")} className="panel flex p-1">{RANGES.map((d) => <Link key={d} href={`/${lang}/admin/traffic?days=${d}`} scroll={false} aria-current={d === range ? "page" : undefined} className={`flex min-h-10 items-center rounded-lg px-4 text-sm font-semibold ${d === range ? "bg-rose text-on" : "text-muted hover:text-ink"}`}>{t("aDays", { n: d })}</Link>)}</nav>
        <p className="text-sm"><span className="font-semibold tabular-nums">{t("aOnline")}: {online}</span> <span className="text-muted">({t("aOnlineHint").toLowerCase()})</span></p>
      </div>
      <TrafficChart lang={lang} data={data} />
      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        <TopList title={t("aTopPages")} items={list(now.pages, (n) => (n === "/" ? t("today") : n))} empty={t("aNoVisits")} />
        <TopList title={t("aSources")} items={list(now.sources, (n) => n || t("aDirect"))} empty={t("aNoVisits")} />
        <TopList title={t("aCountries")} items={list(now.countries, (n) => (n ? countries.of(n) ?? n : t("aUnknown")))} empty={t("aNoVisits")} />
        <TopList title={t("aSystems")} items={list(now.systems)} empty={t("aNoVisits")} />
        <TopList title={t("aBrowsers")} items={list(now.browsers)} empty={t("aNoVisits")} />
        <TopList title={`${t("aLangs")} (${t("aSignedIn", { n: now.members }).toLowerCase()})`} items={list(now.langs, (n) => LANG_NAMES[n as Lang])} empty={t("aNoVisits")} />
      </div>
    </AdminShell>
  );
}
