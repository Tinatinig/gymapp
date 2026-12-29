"use client";
import Link from "next/link";
import { useState } from "react";
import { unlockSound } from "@/lib/beep";
import { today } from "@/lib/dates";
import { labelKey } from "@/lib/i18n";
import { mayLose, programGoal, programsFor, suitable } from "@/lib/plan";
import { usePlayerPrefs } from "@/lib/player-prefs";
import { isMother, stageType } from "@/lib/mama";
import { useStore, useToday } from "@/lib/store";
import { EQUIPMENT, LEVELS, MUSCLES, PROGRAM_GOALS, TYPES, type Program, type ProgramGoal, type Workout } from "@/lib/types";
import { useApp } from "./context";
import { MamaLink } from "./mama";
import { Cover, MovePhoto, WorkoutPhoto } from "./media";
import { pickToday } from "./today";
import { Icon, Notice } from "./ui";
import { ProgramCard, WorkoutCard } from "./workout-bits";

const none = { type: "all", level: "all", length: "all", equipment: "all", focus: "all" };

/** Today's own workout, so this page and the Today page never disagree. */
function Featured({ workouts }: { workouts: Workout[] }) {
  const { t, lang, unlocked, locked } = useApp();
  const s = useStore();
  const [, setPrefs] = usePlayerPrefs();
  const shape = "day -mx-4 block overflow-hidden bg-plum sm:mx-0 sm:grid sm:min-h-96 sm:grid-cols-[1fr_1.5fr] sm:rounded-[2rem]";
  if (!s) return <div role="status" aria-label={t("loading")} className={`${shape} min-h-[34rem]`} />;
  const date = today(), pick = pickToday(s, workouts, date, unlocked, locked, t, lang);
  const pool = (s.profile ? suitable(s.profile, workouts) : workouts.filter((w) => !isMother(w))).filter((w) => !locked(w));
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
        {locked(w) ? <Link href={page} className="btn mt-2 min-h-13! justify-self-start bg-white! px-8! text-ink!"><Icon name="lock" size={18} />{t("learnMore")}</Link>
          : <Link href={`${page}/play`} onClick={() => { unlockSound(); setPrefs({ list: false, own: false }); }} className="btn mt-2 min-h-13! justify-self-start bg-white! px-8! text-ink!"><Icon name="play" size={18} />{t("startTimer")}</Link>}
      </div>
    </section>
  );
}

const GOAL_PHOTO: Record<ProgramGoal, Workout["type"]> = { lose: "cardio", gain: "weights", shape: "pilates", maintain: "home", flexibility: "yoga", mother: "prenatal" };

/** Programs by what she wants to reach. Opens on her own goal. */
function Goals({ programs, workouts }: { programs: Program[]; workouts: Workout[] }) {
  const { t, lang, unlocked, locked } = useApp();
  const s = useStore(), profile = s?.profile ?? null;
  const [chosen, setChosen] = useState<ProgramGoal | null>(null);
  const goals = PROGRAM_GOALS.filter((g) => g !== "lose" || !profile || mayLose(profile));
  const goal = chosen ?? (profile ? programGoal(profile) : "lose"), date = useToday();
  const best = profile ? programsFor(profile, programs, workouts, unlocked).map((p) => p._id) : [];
  const place = (p: Program) => (best.includes(p._id) ? best.indexOf(p._id) : 100 + +p.premium);
  const stage = stageType(profile), shown = programs.filter((p) => p.goal === goal && (!stage || p.type === stage)).sort((a, b) => place(a) - place(b));
  return (
    <section aria-labelledby="goals" className="mt-10">
      <h2 id="goals" className="display mb-3 text-3xl sm:text-4xl">{t("goalsTitle")}</h2>
      <div role="group" aria-labelledby="goals" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {goals.map((g) => g === "mother" ? (
          // It has a page of its own.
          <Link key={g} href={`/${lang}/mama`} aria-current={goal === g || undefined} className="group grid content-start gap-2 rounded-2xl leading-tight aria-[current]:font-semibold aria-[current]:text-rose">
            <span className="block overflow-hidden rounded-2xl outline-offset-3 group-aria-[current]:outline-3 group-aria-[current]:outline-rose"><MovePhoto id="Mama_Side_Stretch" type="prenatal" className="aspect-3/2 lg:aspect-square" /></span>
            <span className="pt-0.5 wrap-break-word">{t(g)}</span></Link>) : (
          <button key={g} type="button" aria-pressed={goal === g} onClick={() => setChosen(g)} className="group grid content-start gap-2 rounded-2xl text-left leading-tight aria-pressed:font-semibold aria-pressed:text-rose">
            <span className="block overflow-hidden rounded-2xl outline-offset-3 group-aria-pressed:outline-3 group-aria-pressed:outline-rose"><Cover name={GOAL_PHOTO[g]} className="aspect-3/2 lg:aspect-square" /></span>
            <span className="pt-0.5 wrap-break-word">{t(g)}</span>
          </button>))}
      </div>
      <div aria-live="polite" className="mt-6">
        <h3 className="display text-2xl">{t(goal)}</h3>
        <p className="mt-1 max-w-2xl">{t(`g_${goal}`)}</p>
        {goal === "mother" && s && <div className="mt-4"><MamaLink s={s} now={date} /></div>}
      </div>
      <ul className="mt-5 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{shown.map((p) => (
        <li key={p._id}><ProgramCard p={p} first={workouts.find((w) => w._id === p.week[0])} locked={locked(p)} lang={lang} t={t} />
          {p._id === best[0] && <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-sage-deep"><Icon name="check" size={16} />{t("yourMatch")}</p>}</li>))}</ul>
      {(goal === "lose" || goal === "gain") && <Link href={`/${lang}/meals#plans`} className="btn-quiet mt-6">{t("goalMeals")}<Icon name="forward" size={18} /></Link>}
    </section>
  );
}

const FIRST = 6;
export function WorkoutLibrary({ workouts, programs }: { workouts: Workout[]; programs: Program[] }) {
  const { t, lang, locked } = useApp();
  const stage = stageType(useStore()?.profile);
  const [f, setF] = useState(none);
  const [all, setAll] = useState(false);
  const has = (v: string, list: string[]) => v === "all" || (v === "none" ? !list.some((e) => e !== "mat" && e !== "chair") : list.includes(v));
  const found = workouts.filter((w) => (f.type === "all" ? (stage ? w.type === stage : !isMother(w)) : w.type === f.type) && (f.level === "all" || w.level === f.level) &&
    (f.length === "all" || (f.length === "short") === w.minutes <= 15) && has(f.equipment, w.equipment) && has(f.focus, w.muscles));
  const active = Object.values(f).filter((v) => v !== "all").length;
  const shown = all || active ? found : found.slice(0, FIRST);
  const select = (k: keyof typeof none, options: [string, string][]) => (
    <label className="min-w-0"><span className="label">{t(k === "type" ? "typeOf" : k)}</span>
      <select className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}><option value="all">{t("all")}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </label>
  );
  const named = (v: string): [string, string] => [v, t(labelKey(v))];
  return (
    <div>
      <h1 className="display mb-4 text-[2.5rem] sm:text-5xl">{t("workouts")}</h1>
      <Featured workouts={workouts} />
      <div className="shelf mt-5 gap-2">
        {([["challenges", "challenges"], ["personal", "madeForYou"], ["plan", "weeklyPlan"]] as const).map(([href, label]) => <Link key={href} href={`/${lang}/${href}`} className="btn-quiet shrink-0">{t(label)}<Icon name="forward" size={18} /></Link>)}
      </div>
      <Goals {...{ programs, workouts }} />
      <section aria-labelledby="singles" className="mt-14">
        <h2 id="singles" className="display text-3xl sm:text-4xl">{t("singles")}</h2>
        <details className="mt-1">
          <summary className="inline-flex min-h-11 items-center gap-2 font-semibold">{t("filters")}{active > 0 && <span className="grid size-6 place-items-center rounded-full bg-rose text-xs text-on">{active}</span>}<span className="turn"><Icon name="down" size={18} /></span></summary>
          <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-5">
            {select("type", TYPES.map(named))}{select("level", LEVELS.map(named))}{select("length", [["short", t("upTo15")], ["long", t("over15")]])}
            {select("equipment", [["none", t("noEquipment")], ...EQUIPMENT.filter((e) => e !== "mat" && e !== "chair").map(named)])}{select("focus", MUSCLES.map(named))}
          </div>
        </details>
        {(f.type === "prenatal" || f.type === "postnatal") && <div className="mt-5"><Notice>{t("maternityWarn")}</Notice></div>}
        {!shown.length ? <div className="mt-8 grid justify-items-start gap-3"><p>{t("noResults")}</p><button className="btn-quiet" onClick={() => setF(none)}>{t("clearFilters")}</button></div>
          : <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-3">{shown.map((w) => <WorkoutCard key={w._id} {...{ w, lang, t }} locked={locked(w)} />)}</div>}
        {shown.length < found.length && <button type="button" className="btn-quiet mt-6" onClick={() => setAll(true)}>{t("showAll", { n: found.length })}</button>}
      </section>
    </div>
  );
}
