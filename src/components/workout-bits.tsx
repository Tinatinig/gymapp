import Link from "next/link";
import { labelKey, type T } from "@/lib/i18n";
import type { Lang, Workout } from "@/lib/types";
import { WorkoutPhoto } from "./media";

export const list = (values: string[], t: T) => values.map((v) => t(labelKey(v))).join(", ");

export function WorkoutCard({ w, lang, t, note }: { w: Workout; lang: Lang; t: T; note?: string }) {
  return (
    <Link href={`/${lang}/workouts/${w._id}`} className="group block">
      <span className="relative block overflow-hidden rounded-2xl"><WorkoutPhoto w={w} className="aspect-4/3 transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none" />
        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-plum/85 px-2.5 py-0.5 text-sm font-semibold text-white">{w.minutes} {t("min")}</span></span>
      <span className="mt-2.5 block text-lg leading-snug font-semibold group-hover:text-rose-deep">{w.title[lang]}</span>
      <span className="block text-sm text-muted">{note && `${note}. `}{t(w.level)}, {list(w.muscles, t).toLowerCase()}</span>
    </Link>
  );
}
