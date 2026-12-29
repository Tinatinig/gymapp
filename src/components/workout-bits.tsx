import Link from "next/link";
import { labelKey, type T } from "@/lib/i18n";
import type { Exercise, Lang, Program, Workout, WorkoutItem } from "@/lib/types";
import { isMother } from "@/lib/mama";
import { Cover, WorkoutPhoto } from "./media";
import { Icon } from "./ui";

export const list = (values: string[], t: T) => values.map((v) => t(labelKey(v))).join(", ");
/** One set in words. Long cardio parts read better in minutes. */
export const amount = (i: WorkoutItem, t: T) => i.reps ? `${i.reps} ${t("reps")}` : i.secs >= 120 && i.secs % 60 === 0 ? `${i.secs / 60} ${t("min")}` : `${i.secs} ${t("sec")}`;

/** Instructions of an exercise. A gym machine first explains how to adjust and use it. */
export const HowTo = ({ e, t, lang, open }: { e: Exercise; t: T; lang: Lang; open?: boolean }) => (["setup", "steps"] as const).map((k) => e[k] && (
  <details key={k} open={open} className="text-sm"><summary className="flex min-h-11 items-center gap-1 font-semibold text-rose">{t(k === "setup" ? "setup" : "howTo")}<span className="turn"><Icon name="down" size={16} /></span></summary><ol className="list-decimal space-y-1 pl-5">{e[k][lang].map((s) => <li key={s}>{s}</li>)}</ol></details>));

const Lock = ({ x, t }: { x: { type: string }; t: T }) => <span className="day absolute top-3 right-3 flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-sm"><Icon name="lock" size={16} />{t(isMother(x) ? "mmName" : "premium")}</span>;
export function WorkoutCard({ w, locked, lang, t, note }: { w: Workout; locked?: boolean; lang: Lang; t: T; note?: string }) {
  return (
    <Link href={`/${lang}/workouts/${w._id}`} className="group block">
      <span className="relative block overflow-hidden rounded-2xl"><WorkoutPhoto w={w} className="aspect-4/3 transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none" />
        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-plum/85 px-2.5 py-0.5 text-sm font-semibold text-white">{w.minutes} {t("min")}</span>{locked && <Lock x={w} t={t} />}</span>
      <span className="mt-2.5 block text-lg leading-snug font-semibold group-hover:text-rose-deep">{w.title[lang]}</span>
      <span className="block text-sm text-muted">{note && `${note}. `}{t(w.level)}, {list(w.muscles, t).toLowerCase()}</span>
    </Link>
  );
}

/** The picture is the program's first workout, so programs of one type look different. */
export function ProgramCard({ p, first, locked, lang, t }: { p: Program; first?: Workout; locked: boolean; lang: Lang; t: T }) {
  return (
    <Link href={`/${lang}/programs/${p._id}`} className="group block">
      <span className="relative block overflow-hidden rounded-3xl">{first ? <WorkoutPhoto w={first} className="aspect-3/2 transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none" /> : <Cover name={p.type} className="aspect-3/2" />}
        {locked && <Lock x={p} t={t} />}</span>
      <span className="display mt-3 block text-xl group-hover:text-rose-deep">{p.title[lang]}</span>
      <span className="block">{p.summary[lang]}</span>
      <span className="block text-sm text-muted">{p.weeks} {t("weeks")}, {t("perWeek", { n: p.week.length })}, {t(p.level).toLowerCase()}</span>
    </Link>
  );
}
