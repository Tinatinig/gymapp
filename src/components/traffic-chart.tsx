import type { growth } from "@/lib/admin-stats";
import { translator, type Key } from "@/lib/i18n";
import type { traffic } from "@/lib/traffic";
import type { Lang } from "@/lib/types";
import { DayChart, type Metric } from "./day-chart";

const NUMBERS = [["visitors", "aVisitors"], ["bounce", "aBounce", "percent"], ["seconds", "aLength", "time"]] as const satisfies readonly (readonly ["visitors" | "bounce" | "seconds", Key, Metric["kind"]?])[];

/** Visitors and new accounts, day by day. Both must cover the same days. */
export function TrafficChart({ lang, data, accounts }: { lang: Lang; data: Awaited<ReturnType<typeof traffic>>; accounts: Awaited<ReturnType<typeof growth>> }) {
  const t = translator(lang), [visitors, ...rest] = NUMBERS.map(([key, label, kind]): Metric => ({ key, label: t(label), kind, now: data.now[key], before: data.before[key], days: data.days.map((d) => d[key]), old: data.old.map((d) => d[key]) }));
  const joined: Metric = { key: "accounts", label: t("stNewAccounts"), now: accounts.joined.length, before: accounts.old.reduce((a, n) => a + n, 0), days: accounts.days, old: accounts.old };
  return <DayChart title={t("aByDay")} dates={data.days.map((d) => d.date)} metrics={[visitors, joined, ...rest]} />;
}
