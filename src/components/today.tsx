"use client";
import Link from "next/link";
import { useState } from "react";
import { cycleInfo, type CycleInfo } from "@/lib/cycle";
import { noteFor, periodSnacks } from "@/lib/cycle-notes";
import { addDays, weekday } from "@/lib/dates";
import type { Dish } from "@/lib/content";
import { APP_NAME, dayName, formatDate, type T } from "@/lib/i18n";
import { CLIPS } from "@/lib/media";
import { suitable, weeklyPlan } from "@/lib/plan";
import { useStore, useToday, type State } from "@/lib/store";
import type { Lang, Program, Workout } from "@/lib/types";
import { ChallengeToday } from "./challenges";
import { useApp } from "./context";
import { CycleRing, PHASE_COLOR, RingDays } from "./cycle-ring";
import { DishCard, DishSheet, type OpenDish } from "./dish";
import { Feed } from "./feed";
import { Cover, WorkoutPhoto } from "./media";
import { Offers } from "./offers";
import { Stage } from "./stage";
import { Icon, Skeleton } from "./ui";
import { WaterCard } from "./water";
import { ProgramCard } from "./workout-bits";

export function nextPeriodText(info: CycleInfo, t: T) {
  return info.late ? t("lateBy", { n: info.late }) : info.daysToNext === 0 ? t("expectedToday") : t("inDays", { n: info.daysToNext });
}

type WelcomeContent = { programs: Program[]; dishes: Dish[]; dishCount: number };

function Welcome({ s, date, workouts, programs, dishes, dishCount }: WelcomeContent & { s: State; date: string; workouts: Workout[] }) {
  const { t, lang } = useApp();
  const [dish, setDish] = useState<OpenDish | null>(null);
  return (
    <>
      <section>
        <Stage day={Math.floor(Date.parse(date) / 86_400_000)} welcome={
          <div className="hero day bg-sky">
            <div className="hero-stage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/cover/hero.webp" alt="" fetchPriority="high" />
              <span aria-hidden="true" className="hero-word">{APP_NAME}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/cover/hero-woman.webp" alt="" />
            </div>
            <p className="absolute top-3 left-4 text-xs font-semibold sm:top-auto sm:bottom-6 sm:left-6 sm:text-sm">{t("homeOrGym")}</p>
            <dl className="absolute inset-x-4 bottom-3 grid grid-cols-3 rounded-3xl bg-white/65 px-2 py-2 text-center backdrop-blur-md sm:inset-x-auto sm:right-6 sm:bottom-6 sm:gap-4 sm:px-6">
              {([["nWorkouts", workouts.length], ["nExercises", CLIPS.size], ["nDishes", dishCount]] as const).map(([k, n]) => <div key={k} className="flex flex-col-reverse justify-end"><dt className="text-xs leading-tight sm:text-sm">{t(k)}</dt><dd className="text-2xl font-semibold tabular-nums">{n}</dd></div>)}
            </dl>
          </div>
        } />
        <div className="mt-3 grid items-end gap-x-12 gap-y-3 md:mt-6 md:grid-cols-[1.5fr_1fr]">
          <h1 className={`display ${lang === "en" ? "text-[2.1rem] sm:text-5xl" : "text-[1.7rem] sm:text-[2.6rem]"}`}>{t("tagline")}</h1>
          <div><p className="text-lg text-ink/80">{t("welcomeText")}</p>
            <Link className="btn mt-4 min-h-14! w-full text-lg sm:w-auto sm:px-9!" href={`/${lang}/onboarding`}>{t("findWorkout")}</Link></div>
        </div>
        <p className="mt-4 text-sm text-muted">{t("localNote")}</p>
      </section>
      <Feed rest s={s} date={date} dishes={dishes} className="mt-12 sm:mt-16" />
      <Offers s={s} className="mt-12 sm:mt-16" />
      <div className="mt-10 sm:mt-14"><WaterCard s={s} date={date} wide /></div>
      {programs.length > 0 && <section className="mt-16 sm:mt-24" aria-labelledby="wp"><h2 id="wp" className="display mb-5 text-3xl sm:text-4xl">{t("welcomePrograms")}</h2>
        <div className="shelf gap-4">{programs.map((p) => <div key={p._id} className="w-[78%] shrink-0 sm:w-80"><ProgramCard p={p} first={workouts.find((w) => w._id === p.week[0])} locked={false} lang={lang} t={t} /></div>)}</div></section>}
      <section className="mt-16 grid items-center gap-8 rounded-[2rem] bg-card p-6 sm:mt-24 sm:p-10 md:grid-cols-[1fr_1.5fr]" aria-labelledby="wc">
        <svg viewBox="0 0 200 200" aria-hidden="true" className="mx-auto w-full max-w-60"><RingDays length={28} periodLength={5} day={28} /></svg>
        <div><h2 id="wc" className="display text-3xl sm:text-4xl">{t("phaseTips")}</h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-2">{([["menstrual", "period1"], ["follicular", "follicular"], ["ovulatory", "ovulatory"], ["luteal", "luteal1"]] as const).map(([p, note]) => <div key={p}><dt className="flex items-center gap-2 font-semibold"><span aria-hidden="true" className="size-3 rounded-full" style={{ background: PHASE_COLOR[p] }} />{t(p)}</dt><dd className="mt-1 text-ink/80">{t(`feel_${note}`)}</dd></div>)}</dl></div>
      </section>
      {dishes.length > 0 && <section className="mt-16 sm:mt-24" aria-labelledby="wd"><h2 id="wd" className="display mb-5 text-3xl sm:text-4xl">{t("welcomeDishes")}</h2>
        <div className="shelf gap-4">{dishes.map((d) => <div key={d.r._id} className="w-[68%] shrink-0 sm:w-64"><DishCard r={d.r} meal={d.meals[0]} locked={false} onOpen={() => setDish({ r: d.r, meal: d.meals[0], portion: 1 })} /></div>)}</div></section>}
      {dish && <DishSheet dish={dish} onClose={() => setDish(null)} />}
    </>
  );
}

/** What to do today: an active program first, then the weekly plan, then a suggestion that changes daily. */
export function pickToday(s: State, all: Workout[], date: string, unlocked: boolean, t: T, lang: Lang) {
  const p = s.program;
  if (p && p.done < p.week.length * p.weeks) {
    const w = all.find((w) => w._id === p.week[p.done % p.week.length]);
    if (w) return { w, label: t("fromProgram", { title: p.title[lang], n: p.done + 1, total: p.week.length * p.weeks }) };
  }
  if (!s.profile) return null;
  if (unlocked) {
    const hit = weeklyPlan(s.profile, all).find((d) => d.day === weekday(date));
    return hit ? { w: hit.workout, label: t("weeklyPlan") } : null;
  }
  const pool = suitable(s.profile, all);
  return pool.length ? { w: pool[Math.floor(Date.parse(date) / 86_400_000) % pool.length], label: t("suggested") } : null;
}

export function Today({ workouts, welcome }: { workouts: Workout[]; welcome: WelcomeContent }) {
  const s = useStore();
  const { t, lang, unlocked } = useApp();
  const date = useToday();
  if (!s) return <Skeleton label={t("loading")} />;
  if (!s.profile && !s.program && !s.challenges.length && !s.logs.length) return <Welcome {...welcome} {...{ s, date, workouts }} />;
  const pick = pickToday(s, workouts, date, unlocked, t, lang);
  const done = s.logs.find((l) => l.date === date);
  const info = s.profile?.maternity === "pregnant" ? null : cycleInfo(s.periodDays, s.profile ?? { cycleLength: 28, periodLength: 5 }, date);
  const note = info && noteFor(info);
  const monday = addDays(date, -((weekday(date) + 6) % 7));
  const trained = s.logs.filter((l) => l.date >= monday && l.date <= date).length, goal = s.profile?.days ?? 3;
  const pose = done ? done.type : pick ? pick.w.type : "rest";
  return (
    <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[1.35fr_1fr]">
      <h1 className="display mb-2 text-[2rem] max-md:-order-2 sm:text-[2.5rem] md:col-span-2">{t("hello")}, {formatDate(date, lang)}</h1>
      <div className="contents md:grid md:gap-4">
        <section className="overflow-hidden rounded-[2rem] bg-card" aria-label={t("todaysWorkout")}>
          {!done && pick ? <WorkoutPhoto w={pick.w} className="h-44 sm:h-80" /> : <Cover name={pose === "rest" ? "stretching" : pose} className="h-36 sm:h-72" />}
          <div className="grid gap-2 p-6 pt-4">
            {done ? <><h2 className="display text-3xl">{t("doneToday")}</h2><p className="text-ink/80">{t("doneTodayText", { title: done.title[lang], min: done.minutes })}</p></> : pick ? (
              <>
                <h2 className="display text-3xl">{pick.w.title[lang]}</h2>
                <p className="text-ink/80">{pick.w.summary[lang]}</p>
                <p className="text-sm text-ink/80">{pick.w.minutes} {t("min")}, {t(pick.w.level).toLowerCase()}. {pick.label}</p>
                {note && <div className="mt-1 rounded-2xl bg-blush/60 px-4 py-3 text-sm"><h3 className="font-semibold">{t("beforeWorkout")}</h3><p>{t(s.profile?.maternity === "postpartum" ? "maternityWarn" : `train_${note}`)}</p></div>}
                <Link href={`/${lang}/workouts/${pick.w._id}`} className="btn mt-2 sm:justify-self-start sm:px-8!">{t("startWorkout")}</Link>
              </>
            ) : <><h2 className="display text-3xl">{t("restDay")}</h2><p className="text-ink/80">{t("restDayText")}</p><Link href={`/${lang}/workouts`} className="btn-quiet mt-2 justify-self-start">{t("browseFirst")}</Link></>}
          </div>
        </section>
        <ChallengeToday s={s} now={date} />
        <section className="card" aria-labelledby="wk">
          <div className="flex items-center justify-between"><h2 id="wk" className="font-semibold">{t("thisWeek")}</h2><Link href={`/${lang}/plan`} className="inline-flex min-h-11 items-center text-sm font-semibold text-rose">{t("weeklyPlan")}</Link></div>
          <p className="text-sm">{trained >= goal ? t("weekDone") : t("weekLeft", { n: goal - trained })}</p>
          <ol className="mt-1 grid grid-cols-7 gap-1 text-center text-xs text-muted">
            {Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((d) => {
              const hit = s.logs.some((l) => l.date === d);
              return <li key={d} aria-label={`${formatDate(d, lang)}${hit ? `, ${t("doneToday").toLowerCase()}` : ""}`} aria-current={d === date ? "date" : undefined}>{dayName(weekday(d), lang)}<span className={`mx-auto mt-1 grid aspect-square w-full max-w-10 place-items-center rounded-full text-sm ${hit ? "bg-sage-deep text-on" : d === date ? "border-2 border-ink font-semibold text-ink" : "bg-line/60"}`}>{hit ? <Icon name="check" size={18} /> : +d.slice(8)}</span></li>;
            })}
          </ol>
        </section>
      </div>
      <div className="contents md:grid md:gap-4">
        <WaterCard s={s} date={date} />
        <section className="card" aria-label={t("cycle")}>
          {info && note ? <><div className="flex items-center gap-4 sm:gap-5"><CycleRing compact info={info} t={t} /><div className="min-w-0"><h2 className="display text-xl">{t(info.phase)}</h2><p className="mt-1 text-sm text-muted">{t("nextPeriod")}: {nextPeriodText(info, t)}</p><Link className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose" href={`/${lang}/cycle`}>{t("cycle")}<Icon name="forward" size={16} /></Link></div></div>
            <p className="mt-4">{t(note === "late" ? "about_late" : `feel_${note}`)}</p>
            {info.phase === "menstrual" && <div className="mt-4 border-t border-line pt-4">
              <h3 className="font-semibold">{t("snacksTitle")}</h3><p className="mt-1 text-sm text-muted">{t("snacksText")}</p>
              <ul className="mt-2 divide-y divide-line">{periodSnacks(info.day, s.profile).map((id) => <li key={id} className="py-2.5"><span className="font-medium">{t(`sn_${id}`)}</span><span className="block text-sm text-muted">{t(`sw_${id}`)}</span></li>)}</ul>
            </div>}</>
            : s.profile?.maternity === "pregnant" ? <p className="text-muted">{t("pregnantPaused")}</p>
            : <div><h2 className="display text-xl">{t("addCycle")}</h2><p className="mt-1 mb-4 text-muted">{t("addCycleText")}</p><Link className="btn-quiet" href={`/${lang}/cycle`}>{t("addCycle")}</Link></div>}
        </section>
      </div>
      <Feed s={s} date={date} dishes={welcome.dishes} className="mt-6 md:col-span-2" />
      <Offers s={s} className="mt-6 md:col-span-2" />
    </div>
  );
}
