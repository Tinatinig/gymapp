import Link from "next/link";
import { labelKey, type T } from "@/lib/i18n";
import type { Lang, Workout } from "@/lib/types";
import { Icon } from "./ui";

export const list = (values: string[], t: T) => values.map((v) => t(labelKey(v))).join(", ");

export function WorkoutCard({ w, lang, t, note }: { w: Workout; lang: Lang; t: T; note?: string }) {
  return (
    <Link href={`/${lang}/workouts/${w._id}`} className="card group flex flex-col gap-2 hover:bg-blush/50">
      <span className="flex items-center justify-between gap-2"><span className="tag">{t(w.type)}</span><span className="text-sm text-muted">{note ?? `${w.minutes} ${t("min")}`}</span></span>
      <span className="display text-xl">{w.title[lang]}</span>
      <span className="text-sm text-muted">{w.summary[lang]}</span>
      <span className="mt-auto flex items-center justify-between pt-2 text-sm text-muted">
        <span>{t(w.level)}, {w.equipment.length ? list(w.equipment, t) : t("noEquipment")}</span><Icon name="forward" size={18} />
      </span>
    </Link>
  );
}
