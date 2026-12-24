import Link from "next/link";
import { labelKey, type T } from "@/lib/i18n";
import type { Lang, Workout } from "@/lib/types";
import { Cover } from "./media";

export const list = (values: string[], t: T) => values.map((v) => t(labelKey(v))).join(", ");

export function WorkoutCard({ w, lang, t, note }: { w: Workout; lang: Lang; t: T; note?: string }) {
  return (
    <Link href={`/${lang}/workouts/${w._id}`} className="group flex flex-col overflow-hidden rounded-3xl bg-card">
      <Cover name={w.type} className="h-40" />
      <span className="flex flex-1 flex-col gap-1 p-5">
        <span className="display text-xl">{w.title[lang]}</span>
        <span className="text-sm text-muted">{w.summary[lang]}</span>
        <span className="mt-auto pt-2 text-sm font-medium">{note ?? `${w.minutes} ${t("min")}`}, {t(w.level).toLowerCase()}</span>
      </span>
    </Link>
  );
}
