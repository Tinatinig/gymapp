import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav, Tiles } from "@/components/admin-bits";
import { AutoRefresh } from "@/components/auto-refresh";
import { DayChart } from "@/components/day-chart";
import { PageHead } from "@/components/ui";
import { adminViewer } from "@/lib/admin";
import { growth, newestUsers } from "@/lib/admin-stats";
import { locale, translator } from "@/lib/i18n";
import { countOpen } from "@/lib/messages";
import { traffic } from "@/lib/traffic";
import type { Lang } from "@/lib/types";

export const metadata: Metadata = { robots: { index: false } };
/** Always the current numbers, so nothing here can be prepared in advance. */
export const instant = false;

export default async function Page({ params }: PageProps<"/[lang]/admin">) {
  const lang = (await params).lang as Lang, t = translator(lang), base = `/${lang}/admin`;
  await adminViewer(lang);
  const [visits, g, newest, open] = await Promise.all([traffic(7), growth(), newestUsers(5), countOpen()]);
  const [yesterday, today] = visits.days.slice(-2), day = new Intl.DateTimeFormat(locale(lang), { dateStyle: "medium", timeZone: "Asia/Tbilisi" });
  return (
    <>
      <AutoRefresh />
      <AdminNav lang={lang} on="overview" />
      <PageHead title={t("aOverview")} />
      <Tiles items={[
        { label: t("aOnline"), value: visits.online, hint: t("aOnlineHint"), href: `${base}/traffic` },
        { label: t("aVisitorsToday"), value: today.visitors, hint: t("aYesterday", { n: yesterday.visitors }), href: `${base}/traffic` },
        { label: t("aViewsToday"), value: today.views, hint: t("aYesterday", { n: yesterday.views }), href: `${base}/traffic` },
        { label: t("aNewWeek"), value: g.new7, href: `${base}/users?show=new` },
        { label: t("aWaiting"), value: g.requests, href: `${base}/users?show=asked` },
        { label: t("aUnanswered"), value: open, href: `${base}/messages` },
      ]} />
      <DayChart title={t("aPerDay")} unit={t("aVisitors")} data={visits.days.map((d) => ({ date: d.date, n: d.visitors }))} />
      <section className="card p-5!"><div className="mb-1 flex items-center justify-between gap-4"><h2 className="font-semibold">{t("aNewUsers")}</h2><Link href={`${base}/users`} className="inline-flex min-h-11 items-center text-sm font-semibold text-rose hover:underline">{t("aUsers")}</Link></div>
        <ul className="divide-y divide-line">{newest.map((u) => <li key={u.email} className="flex flex-wrap items-center justify-between gap-x-4 py-3"><span className="min-w-0 font-semibold wrap-anywhere">{u.name || u.email}{u.name && <span className="block text-sm font-normal text-muted">{u.email}</span>}</span><span className="text-sm text-muted">{day.format(u.createdAt)}</span></li>)}</ul></section>
    </>
  );
}
