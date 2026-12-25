"use client";
import Link from "next/link";
import { useState } from "react";
import { unlockSound } from "@/lib/beep";
import { today } from "@/lib/dates";
import { labelKey } from "@/lib/i18n";
import { suitable } from "@/lib/plan";
import { usePlayerPrefs } from "@/lib/player-prefs";
import { useStore } from "@/lib/store";
import { EQUIPMENT, LEVELS, MUSCLES, TYPES, type Workout } from "@/lib/types";
import { useApp } from "./context";
import { Cover, WorkoutPhoto } from "./media";
import { pickToday } from "./today";
import { Icon, Notice } from "./ui";
import { WorkoutCard } from "./workout-bits";

const none = { type: "all", level: "all", length: "all", equipment: "all", focus: "all" };

/** Today's own workout, so this page and the Today page never disagree. */
function Featured({ workouts }: { workouts: Workout[] }) {
  const { t, lang, unlocked } = useApp();
  const s = useStore();
  const [, setPrefs] = usePlayerPrefs();
  const shape = "-mx-4 block overflow-hidden bg-plum sm:mx-0 sm:grid sm:min-h-96 sm:grid-cols-[1fr_1.5fr] sm:rounded-[2rem]";
  if (!s) return <div role="status" aria-label={t("loading")} className={`${shape} min-h-[34rem]`} />;
  const date = today(), pick = pickToday(s, workouts, date, unlocked, t, lang);
  const pool = s.profile ? suitable(s.profile, workouts) : workouts.filter((w) => w.type !== "prenatal" && w.type !== "postnatal");
  const w = pick?.w ?? pool[Math.floor(Date.parse(date) / 86_400_000) % pool.length];
  if (!w) return null;
  const page = `/${lang}/workouts/${w._id}`;
  return (
    <section className={`${shape} group text-white`} aria-labelledby="featured">
      <Link href={page} tabIndex={-1} aria-hidden="true" className="block overflow-hidden sm:order-last"><WorkoutPhoto w={w} className="aspect-4/3 max-h-[38dvh] transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none sm:aspect-auto sm:h-full sm:max-h-none" /></Link>
      <div className="@container grid content-center gap-2 p-5 pb-7 sm:p-8">
        <h2 id="featured" className="display plum-title wrap-anywhere"><Link href={page}>{w.title[lang]}</Link></h2>
        <p className="text-white/85">{w.summary[lang]}</p>
        <p className="font-semibold">{w.minutes} {t("min")}, {t(w.level).toLowerCase()}. {pick?.label ?? t("suggested")}</p>
        {w.premium && !unlocked ? <Link href={page} className="btn mt-2 min-h-13! justify-self-start bg-white! px-8! text-ink!"><Icon name="lock" size={18} />{t("learnMore")}</Link>
          : <Link href={`${page}/play`} onClick={() => { unlockSound(); setPrefs({ list: false, own: false }); }} className="btn mt-2 min-h-13! justify-self-start bg-white! px-8! text-ink!"><Icon name="play" size={18} />{t("startTimer")}</Link>}
      </div>
    </section>
  );
}

export function WorkoutLibrary({ workouts }: { workouts: Workout[] }) {
  const { t, lang } = useApp();
  const [f, setF] = useState(none);
  const has = (v: string, list: string[]) => v === "all" || (v === "none" ? !list.some((e) => e !== "mat" && e !== "chair") : list.includes(v));
  const shown = workouts.filter((w) => (f.type === "all" || w.type === f.type) && (f.level === "all" || w.level === f.level) &&
    (f.length === "all" || (f.length === "short") === w.minutes <= 15) && has(f.equipment, w.equipment) && has(f.focus, w.muscles));
  const select = (k: "level" | "length" | "equipment" | "focus", options: [string, string][]) => (
    <label className="min-w-0"><span className="label">{t(k)}</span>
      <select className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}><option value="all">{t("all")}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </label>
  );
  const active = [f.level, f.length, f.equipment, f.focus].filter((v) => v !== "all").length;
  const named = (v: string): [string, string] => [v, t(labelKey(v))];
  return (
    <div className="studio">
      <h1 className="display mb-4 text-[2.5rem] sm:text-5xl">{t("workouts")}</h1>
      <Featured workouts={workouts} />
      <div className="shelf mt-5 gap-2">
        {([["personal", "madeForYou"], ["programs", "programs"], ["plan", "weeklyPlan"]] as const).map(([href, label]) => <Link key={href} href={`/${lang}/${href}`} className="btn-quiet shrink-0">{t(label)}<Icon name="forward" size={18} /></Link>)}
      </div>
      <div role="group" aria-label={t("workouts")} className="shelf mt-8 gap-3 lg:justify-between">
        {["all", ...TYPES].map((type) => (
          <button key={type} aria-pressed={f.type === type} onClick={() => setF({ ...f, type })} className="group grid w-[5.75rem] shrink-0 content-start gap-2 rounded-2xl text-center text-sm leading-tight aria-pressed:font-semibold aria-pressed:text-rose">
            <span className="grid aspect-square w-full place-items-center overflow-hidden rounded-2xl bg-plum text-white outline-offset-3 group-aria-pressed:outline-3 group-aria-pressed:outline-rose">{type === "all" ? <Icon name="workouts" size={32} /> : <Cover name={type as Workout["type"]} className="h-full" />}</span>
            <span className="pt-0.5 wrap-break-word">{t(type === "all" ? "all" : labelKey(type))}</span>
          </button>))}
      </div>
      <details className="mt-3">
        <summary className="inline-flex min-h-11 items-center gap-2 font-semibold">{t("filters")}{active > 0 && <span className="grid size-6 place-items-center rounded-full bg-rose text-xs text-white">{active}</span>}<span className="turn"><Icon name="down" size={18} /></span></summary>
        <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4">
          {select("level", LEVELS.map(named))}{select("length", [["short", t("upTo15")], ["long", t("over15")]])}
          {select("equipment", [["none", t("noEquipment")], ...EQUIPMENT.filter((e) => e !== "mat" && e !== "chair").map(named)])}{select("focus", MUSCLES.map(named))}
        </div>
      </details>
      {(f.type === "prenatal" || f.type === "postnatal") && <div className="mt-5"><Notice>{t("maternityWarn")}</Notice></div>}
      {!shown.length ? <div className="mt-8 grid justify-items-start gap-3"><p>{t("noResults")}</p><button className="btn-quiet" onClick={() => setF(none)}>{t("clearFilters")}</button></div>
        : f.type !== "all" ? <div className="mt-6 grid gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">{shown.map((w) => <WorkoutCard key={w._id} {...{ w, lang, t }} />)}</div>
        : TYPES.map((type) => [type, shown.filter((w) => w.type === type)] as const).filter(([, group]) => group.length).map(([type, group]) => (
          <section key={type} aria-labelledby={`type-${type}`} className="mt-10">
            <h2 id={`type-${type}`} className="display mb-3 text-2xl sm:text-3xl">{t(type)}</h2>
            <ul className="shelf gap-3 md:grid! md:grid-cols-3">{group.map((w) => <li key={w._id} className="w-[72vw] max-w-72 shrink-0 md:w-auto md:max-w-none"><WorkoutCard {...{ w, lang, t }} /></li>)}</ul>
          </section>))}
    </div>
  );
}
