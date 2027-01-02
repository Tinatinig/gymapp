import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { AdminShell, Figures, Panel, Sources, Steps, TopList } from "@/components/admin-bits";
import { CopyButton } from "@/components/copy-button";
import { TrafficChart } from "@/components/traffic-chart";
import { adminViewer } from "@/lib/admin";
import { growth } from "@/lib/admin-stats";
import { findChallenge } from "@/lib/challenges";
import { formatDate, LANG_NAMES, locale, translator } from "@/lib/i18n";
import { partsOf } from "@/lib/site-parts";
import { RANGES, traffic } from "@/lib/traffic";
import type { Lang } from "@/lib/types";
import { bySource, type Top } from "@/lib/visits";

export const metadata: Metadata = { robots: { index: false } };
/** Always the current numbers, so nothing here can be prepared in advance. */
export const instant = false;
/** Names that sourceOf in visits.ts knows. */
const LINKS = ["Instagram", "TikTok", "Facebook", "WhatsApp"];

export default async function Page({ params, searchParams }: PageProps<"/[lang]/admin/stats">) {
  const lang = (await params).lang as Lang, t = translator(lang);
  await adminViewer(lang);
  const asked = Number((await searchParams).days), range = RANGES.find((d) => d === asked) ?? 7;
  const [data, g, head] = await Promise.all([traffic(range), growth(range), headers()]), { now, online, since } = data;
  const countries = new Intl.DisplayNames(locale(lang), { type: "region" }), host = head.get("host") ?? "", empty = t("aNoVisits");
  const list = (top: Top, name: (n: string) => string) => top.map((x) => ({ name: x.name ? name(x.name) : t("aUnknown"), n: x.visitors }));
  const sold = g.challenges.filter((c) => c.n > 0);
  return (
    <AdminShell on="stats" title={t("aStats")} text={`${t("aTrafficText")}${since ? ` ${t("stSince", { date: formatDate(since, lang) })}` : ""}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label={t("aPeriod")} className="panel flex p-1">{RANGES.map((d) => <Link key={d} href={`/${lang}/admin/stats?days=${d}`} scroll={false} aria-current={d === range ? "page" : undefined} className={`flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold ${d === range ? "bg-rose text-on" : "text-muted hover:text-ink"}`}>{t("aDays", { n: d })}</Link>)}</nav>
        <p className="text-sm"><span className="font-semibold tabular-nums">{t("aOnline")}: {online}</span> <span className="text-muted">({t("aOnlineHint").toLowerCase()})</span></p>
      </div>
      <TrafficChart lang={lang} data={data} accounts={g} />
      <div className="mb-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <section className="panel min-w-0 overflow-hidden"><h2 className="px-5 pt-4 pb-1 font-semibold">{t("aSources")}</h2>
          <Sources lang={lang} rows={bySource(now.sources, g.joined)} older={g.joined.filter((u) => u.source === undefined).length} />
          <details className="border-t border-line px-5 py-1"><summary className="inline-flex min-h-11 items-center text-sm font-semibold text-rose hover:underline">{t("stLinks")}</summary>
            <p className="mb-2 max-w-2xl text-sm text-muted">{t("stLinksText")}</p>
            <ul className="pb-3">{LINKS.map((name) => { const link = `https://${host}/?utm_source=${name.toLowerCase()}`; return <li key={name} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2"><span className="min-w-0"><span className="block text-sm font-semibold">{name}</span><span className="block text-sm text-muted wrap-anywhere">{link}</span></span><CopyButton text={link} name={name} /></li>; })}</ul></details>
        </section>
        <Panel title={t("stPath")}>
          <Steps lang={lang} items={[{ label: t("aVisitors"), n: now.visitors }, { label: t("stOpened"), n: now.signUp }, { label: t("stCreated"), n: g.joined.length }, { label: t("stTried"), n: g.joined.filter((u) => u.tried).length }, { label: t("stHave"), n: g.joined.filter((u) => u.premium).length }]} />
          <p className="mt-4 text-sm text-muted">{t("stPathHint")}</p>
        </Panel>
      </div>
      <div className="mb-8 grid items-start gap-5 md:grid-cols-2 2xl:grid-cols-4">
        <TopList title={t("stUse")} items={partsOf(now.parts, t)} empty={empty} />
        <TopList title={t("aCountries")} items={list(now.countries, (n) => countries.of(n) ?? n)} empty={empty} />
        <TopList title={t("aSystems")} items={list(now.systems, (n) => n)} empty={empty} />
        <TopList title={t("aLangs")} items={list(now.langs, (n) => LANG_NAMES[n as Lang])} empty={empty} />
      </div>
      <h2 className="mb-3 font-semibold">{t("stNow")}</h2>
      <Figures items={[
        { label: t("aUsers"), value: g.users }, { label: t("stSeen7"), value: g.active, hint: t("stSeenHint") }, { label: t("premium"), value: g.premium, hint: t("stOnTrial", { n: g.trial }) },
        { label: t("stChallenges"), value: sold.reduce((sum, c) => sum + c.n, 0), hint: sold.map((c) => `${findChallenge(c.id)!.title[lang]}: ${c.n}`).join(", ") },
      ]} />
    </AdminShell>
  );
}
