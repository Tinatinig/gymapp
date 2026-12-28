import { translator, type Key } from "@/lib/i18n";
import type { traffic } from "@/lib/traffic";
import type { Lang } from "@/lib/types";
import { DayChart, type Metric } from "./day-chart";

const NUMBERS = [["visitors", "aVisitors"], ["visits", "aVisits"], ["views", "aViews"], ["perVisit", "aPerVisit"], ["bounce", "aBounce", "percent"], ["seconds", "aLength", "time"]] as const satisfies readonly (readonly ["visitors" | "visits" | "views" | "perVisit" | "bounce" | "seconds", Key, Metric["kind"]?])[];

export function TrafficChart({ lang, data }: { lang: Lang; data: Awaited<ReturnType<typeof traffic>> }) {
  const t = translator(lang);
  return <DayChart title={t("aTraffic")} dates={data.days.map((d) => d.date)} metrics={NUMBERS.map(([key, label, kind]) => ({ key, label: t(label), kind, now: data.now[key], before: data.before[key], days: data.days.map((d) => d[key]), old: data.old.map((d) => d[key]) }))} />;
}
