"use client";
import Link from "next/link";
import { useState } from "react";
import type { CycleInfo } from "@/lib/cycle";
import { weekday } from "@/lib/dates";
import type { Dish } from "@/lib/content";
import { APP_NAME, formatDate, type T } from "@/lib/i18n";
import { CLIPS } from "@/lib/media";
import { suitable, weeklyPlan } from "@/lib/plan";
import { useStore, useToday, type State } from "@/lib/store";
import type { Lang, Program, Workout } from "@/lib/types";
import { useApp } from "./context";
import { PHASE_COLOR, RingDays } from "./cycle-ring";
import { Day } from "./day";
import { DishCard, DishSheet, type OpenDish } from "./dish";
import { Feed } from "./feed";
import { Cover, WorkoutPhoto } from "./media";
import { Offers } from "./offers";
import { PhotoSlide, slideButton, slidePhoto, Stage } from "./stage";
import { Skeleton } from "./ui";
import { WaterCard } from "./water";
import { ProgramCard } from "./workout-bits";

export function nextPeriodText(info: CycleInfo, t: T) {
  return info.late ? t("lateBy", { n: info.late }) : info.daysToNext === 0 ? t("expectedToday") : t("inDays", { n: info.daysToNext });
}

const dayNumber = (date: string) => Math.floor(Date.parse(date) / 86_400_000);

type WelcomeContent = { programs: Program[]; dishes: Dish[]; dishCount: number };

function Welcome({ s, date, workouts, programs, dishes, dishCount }: WelcomeContent & { s: State; date: string; workouts: Workout[] }) {
  const { t, lang } = useApp();
  const [dish, setDish] = useState<OpenDish | null>(null);
  return (
    <>
      <section>
        <Stage s={s} day={dayNumber(date)} first={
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
      <Feed s={s} date={date} dishes={dishes} className="mt-12 sm:mt-16" />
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
export function pickToday(s: State, all: Workout[], date: string, unlocked: boolean, locked: (w: Workout) => boolean, t: T, lang: Lang) {
  const p = s.program;
  if (p && p.done < p.week.length * p.weeks) {
    const w = all.find((w) => w._id === p.week[p.done % p.week.length]);
    if (w) return { w, label: t("fromProgram", { title: p.title[lang], n: p.done + 1, total: p.week.length * p.weeks }) };
  }
  if (!s.profile) return null;
  // Around pregnancy she gets what her own plan opens, and Premium does not open everything.
  const open = all.filter((w) => !locked(w));
  if (unlocked) {
    const hit = weeklyPlan(s.profile, open).find((d) => d.day === weekday(date));
    return hit ? { w: hit.workout, label: t("weeklyPlan") } : null;
  }
  const pool = suitable(s.profile, open);
  return pool.length ? { w: pool[dayNumber(date) % pool.length], label: t("suggested") } : null;
}

export function Today({ workouts, welcome }: { workouts: Workout[]; welcome: WelcomeContent }) {
  const s = useStore();
  const { t, lang, unlocked, locked } = useApp();
  const date = useToday();
  if (!s) return <Skeleton label={t("loading")} />;
  if (!s.profile && !s.program && !s.challenges.length && !s.logs.length) return <Welcome {...welcome} {...{ s, date, workouts }} />;
  const pick = pickToday(s, workouts, date, unlocked, locked, t, lang);
  const done = s.logs.find((l) => l.date === date);
  const pose = done ? done.type : pick ? pick.w.type : "rest";
  return (
    <div className="grid grid-cols-1 gap-10">
      <h1 className="display -mb-6 text-[2rem] sm:text-[2.5rem]">{t("hello")}, {formatDate(date, lang)}</h1>
      <Stage s={s} day={dayNumber(date)} first={
        <PhotoSlide photo={!done && pick ? <WorkoutPhoto w={pick.w} className={slidePhoto} /> : <Cover name={pose === "rest" ? "stretching" : pose} className={slidePhoto} />}
          title={done ? t("doneToday") : pick ? pick.w.title[lang] : t("restDay")}>
          <p className="mt-2 sm:mt-4 sm:text-lg">{done ? t("doneTodayText", { title: done.title[lang], min: done.minutes }) : pick ? pick.w.summary[lang] : t("restDayText")}</p>
          {!done && pick && <p className="mt-2 text-sm text-white/85">{pick.w.minutes} {t("min")}, {t(pick.w.level).toLowerCase()}. {pick.label}</p>}
          {!done && <Link href={`/${lang}/workouts${pick ? `/${pick.w._id}` : ""}`} className={`${slideButton} mt-4 sm:mt-7`}>{t(pick ? "startWorkout" : "browseFirst")}</Link>}
        </PhotoSlide>
      } />
      <Day s={s} now={date} workouts={workouts} />
      <Feed s={s} date={date} dishes={welcome.dishes} />
      <Offers s={s} />
    </div>
  );
}
