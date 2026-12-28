import type { Metadata } from "next";
import { AdminShell, Figures, TopList } from "@/components/admin-bits";
import { DayChart } from "@/components/day-chart";
import { adminViewer } from "@/lib/admin";
import { growth } from "@/lib/admin-stats";
import { findChallenge } from "@/lib/challenges";
import { locale, translator } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export const metadata: Metadata = { robots: { index: false } };
/** Always the current numbers, so nothing here can be prepared in advance. */
export const instant = false;

export default async function Page({ params }: PageProps<"/[lang]/admin/stats">) {
  const lang = (await params).lang as Lang, t = translator(lang);
  await adminViewer(lang);
  const g = await growth(), countries = new Intl.DisplayNames(locale(lang), { type: "region" });
  const some = (items: { name: string; n: number }[]) => items.filter((x) => x.n > 0).sort((a, b) => b.n - a.n), empty = t("stNothing");
  return (
    <AdminShell on="stats" title={t("aStats")} text={t("stText")}>
      <Figures items={[
          { label: t("aUsers"), value: g.users }, { label: t("stNew7"), value: g.new7 }, { label: t("stNew30"), value: g.new30 },
          { label: t("stSeen7"), value: g.seen7, hint: t("stSeenHint") }, { label: t("stSeen30"), value: g.seen30, hint: t("stSeenHint") }, { label: t("aAsked"), value: g.requests, hint: t("stAskedHint") },
        ]} />
      <DayChart title={t("stSignups")} dates={g.signups.map((d) => d.date)} metrics={[{ key: "n", label: t("aUsers"), now: g.new30, days: g.signups.map((d) => d.n) }]} />
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          <TopList title={t("aPlan")} empty={empty} items={some([{ name: t("premium"), n: g.premium }, { name: t("aTrial"), n: g.trial }, { name: t("aFree"), n: g.free }])} />
          <TopList title={t("stMethod")} empty={empty} items={some([{ name: "Google", n: g.google }, { name: t("email"), n: g.email }])} />
          <TopList title={t("stCountries")} empty={empty} items={g.countries.map(({ name, n }) => ({ name: name ? countries.of(name) ?? name : t("aUnknown"), n }))} />
          <TopList title={t("stDevices")} empty={empty} items={g.devices.map(({ name, n }) => ({ name: name || t("aUnknown"), n }))} />
          <TopList title={t("stMade")} empty={empty} items={some([{ name: t("stFull"), n: g.made.full }, { name: t("workouts"), n: g.made.workout }, { name: t("meals"), n: g.made.meals }])} />
          <TopList title={t("stChallenges")} empty={empty} items={some(g.challenges.map(({ id, n }) => ({ name: findChallenge(id)!.title[lang], n })))} />
        </div>
    </AdminShell>
  );
}
