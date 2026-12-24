"use client";
import Link from "next/link";
import { useState } from "react";
import { cycleInfo, type CycleInfo } from "@/lib/cycle";
import { addDays, today, weekday } from "@/lib/dates";
import { dayName, formatDate, type T } from "@/lib/i18n";
import { suitable, weeklyPlan } from "@/lib/plan";
import { GLASS_ML } from "@/lib/stats";
import { update, useStore, type State } from "@/lib/store";
import type { Lang, Workout } from "@/lib/types";
import { useApp } from "./context";
import { CycleRing, RingDays } from "./cycle-ring";
import { Cover } from "./media";
import { Icon, Skeleton } from "./ui";

export function nextPeriodText(info: CycleInfo, t: T) {
  return info.late ? t("lateBy", { n: info.late }) : info.daysToNext === 0 ? t("expectedToday") : t("inDays", { n: info.daysToNext });
}

function Welcome() {
  const { t, lang } = useApp();
  return (
    <section className="grid items-center gap-x-10 gap-y-6 md:min-h-[70vh] md:grid-cols-[1.1fr_1fr]">
      <div className="relative mx-auto w-full max-w-64 md:order-last md:max-w-md">
        <Cover name="welcome" className="absolute inset-[11%] h-[78%] w-[78%]! rounded-full" />
        <svg viewBox="0 0 200 200" aria-hidden="true" className="relative"><RingDays length={28} periodLength={5} day={28} grow /></svg>
      </div>
      <div className="max-md:text-center">
        <h1 className={`display ${lang === "ka" ? "text-[2rem] sm:text-[2.75rem]" : "text-[2.35rem] sm:text-5xl lg:text-[3.5rem]"}`}>{t("tagline")}</h1>
        <p className="mt-4 max-w-md text-lg text-muted max-md:mx-auto">{t("welcomeText")}</p>
        <div className="mt-6 flex flex-wrap gap-3 max-md:justify-center"><Link className="btn px-7!" href={`/${lang}/onboarding`}>{t("start")}</Link><Link className="btn-quiet" href={`/${lang}/workouts`}>{t("browseFirst")}</Link></div>
        <p className="mt-3">{t("haveAccount")} <Link className="inline-flex min-h-11 items-center font-semibold text-rose" href={`/${lang}/sign-in`}>{t("signIn")}</Link></p>
        <p className="max-w-md text-sm text-muted max-md:mx-auto">{t("localNote")}</p>
      </div>
    </section>
  );
}

/** What to do today: an active program first, then the weekly plan, then a suggestion that changes daily. */
function pickToday(s: State, all: Workout[], date: string, unlocked: boolean, t: T, lang: Lang) {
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

/** Fills one step per glass. `pour` counts added glasses, so each one replays the falling water. */
function Glass({ part, pour }: { part: number; pour: number }) {
  const wave = "M0 0" + "q15 -6 30 0t30 0".repeat(4) + "V130H0z";
  return (
    <svg viewBox="0 0 110 136" aria-hidden="true" className="w-20 shrink-0 min-[360px]:w-28">
      <clipPath id="glass"><path d="M14 14H96L87 118Q86 126 78 126H32Q24 126 23 118z" /></clipPath>
      <g clipPath="url(#glass)">
        <rect width="110" height="136" fill="var(--color-sky)" opacity=".45" />
        {pour > 0 && <rect key={pour} className="pour" x="51" y="0" width="8" height="126" rx="4" fill="#7fb0c6" />}
        <g className="water-level" style={{ transform: `translateY(${part ? 126 - part * 98 : 140}px)` }}>
          <path className="wave-back" d={wave} fill="#9cc4d5" transform="translate(0 -3)" /><path className="wave" d={wave} fill="var(--color-water)" />
        </g>
        <path d="M27 24L33 108" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".45" />
      </g>
      <path d="M12 10L22 118Q23 128 33 128H77Q87 128 88 118L98 10" fill="none" stroke="#9db4be" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function WaterCard({ s, date }: { s: State; date: string }) {
  const { t } = useApp();
  const [pour, setPour] = useState(0);
  const n = s.water[date] ?? 0, goal = s.waterGoal;
  const set = (v: number) => update((s) => ({ water: { ...s.water, [date]: Math.min(30, Math.max(0, v)) } }));
  return (
    <section className="card flex items-center gap-4 min-[360px]:gap-5" aria-labelledby="water-h">
      <Glass part={Math.min(1, n / goal)} pour={pour} />
      <div className="min-w-0 flex-1">
        <h2 id="water-h" className="font-semibold">{t("water")}</h2>
        <div aria-live="polite">
          <p className="mt-1"><span className="display text-3xl tabular-nums">{n * GLASS_ML}</span> <span className="text-muted">{t("ofMl", { n: goal * GLASS_ML })}</span></p>
          <p className="text-sm text-muted">{n >= goal ? t("waterDone") : t("glasses", { n, goal })}</p>
        </div>
        <div className="mt-3 flex gap-2">
          <button className="btn flex-1 bg-water-deep! px-3! whitespace-nowrap hover:bg-[#2c5a70]!" aria-label={`${t("addGlass")}, ${GLASS_ML} ${t("ml")}`} onClick={() => { set(n + 1); setPour(pour + 1); }}><Icon name="plus" size={18} />{GLASS_ML} {t("ml")}</button>
          <button className="btn-quiet size-11 shrink-0 p-0!" aria-label={t("removeGlass")} disabled={!n} onClick={() => set(n - 1)}><Icon name="minus" /></button>
        </div>
      </div>
    </section>
  );
}

export function Today({ workouts }: { workouts: Workout[] }) {
  const s = useStore();
  const { t, lang, unlocked } = useApp();
  if (!s) return <Skeleton label={t("loading")} />;
  if (!s.profile && !s.program && !s.logs.length) return <Welcome />;
  const date = today();
  const pick = pickToday(s, workouts, date, unlocked, t, lang);
  const done = s.logs.find((l) => l.date === date);
  const info = s.profile?.maternity === "pregnant" ? null : cycleInfo(s.periodDays, s.profile ?? { cycleLength: 28, periodLength: 5 }, date);
  const monday = addDays(date, -((weekday(date) + 6) % 7));
  const pose = done ? done.type : pick ? pick.w.type : "rest";
  return (
    <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[1.35fr_1fr]">
      <h1 className="display mb-2 text-[2rem] sm:text-[2.5rem] md:col-span-2">{t("hello")}, {formatDate(date, lang)}</h1>
      <div className="contents md:grid md:gap-4">
        <section className="overflow-hidden rounded-[2rem] bg-card" aria-label={t("todaysWorkout")}>
          <Cover name={pose === "rest" ? "stretching" : pose} className="h-52 sm:h-72" />
          <div className="grid gap-2 p-6 pt-4">
            {done ? <><h2 className="display text-3xl">{t("doneToday")}</h2><p className="text-ink/80">{t("doneTodayText", { title: done.title[lang], min: done.minutes })}</p></> : pick ? (
              <>
                <h2 className="display text-3xl">{pick.w.title[lang]}</h2>
                <p className="text-ink/80">{pick.w.summary[lang]}</p>
                <p className="text-sm text-ink/80">{pick.w.minutes} {t("min")}, {t(pick.w.level).toLowerCase()}. {pick.label}</p>
                <Link href={`/${lang}/workouts/${pick.w._id}`} className="btn mt-2 sm:justify-self-start sm:px-8!">{t("startWorkout")}</Link>
              </>
            ) : <><h2 className="display text-3xl">{t("restDay")}</h2><p className="text-ink/80">{t("restDayText")}</p><Link href={`/${lang}/workouts`} className="btn-quiet mt-2 justify-self-start">{t("browseFirst")}</Link></>}
          </div>
        </section>
        <section className="card max-md:order-last" aria-labelledby="wk">
          <div className="flex items-center justify-between"><h2 id="wk" className="font-semibold">{t("thisWeek")}</h2><Link href={`/${lang}/plan`} className="inline-flex min-h-11 items-center text-sm font-semibold text-rose">{t("weeklyPlan")}</Link></div>
          <ol className="mt-1 grid grid-cols-7 gap-1 text-center text-xs text-muted">
            {Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((d) => {
              const hit = s.logs.some((l) => l.date === d);
              return <li key={d} aria-label={`${formatDate(d, lang)}${hit ? `, ${t("doneToday").toLowerCase()}` : ""}`} aria-current={d === date ? "date" : undefined}>{dayName(weekday(d), lang)}<span className={`mx-auto mt-1 grid aspect-square w-full max-w-10 place-items-center rounded-full text-sm ${hit ? "bg-sage-deep text-white" : d === date ? "border-2 border-ink font-semibold text-ink" : "bg-line/60"}`}>{hit ? <Icon name="check" size={18} /> : +d.slice(8)}</span></li>;
            })}
          </ol>
        </section>
      </div>
      <div className="contents md:grid md:gap-4">
        <section className="card flex items-center gap-4 sm:gap-5" aria-label={t("cycle")}>
          {info ? <><CycleRing compact info={info} t={t} /><div className="min-w-0"><h2 className="display text-xl">{t(info.phase)}</h2><p className="mt-1 text-sm text-muted">{t("nextPeriod")}: {nextPeriodText(info, t)}</p><Link className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose" href={`/${lang}/cycle`}>{t("cycle")}<Icon name="forward" size={16} /></Link></div></>
            : s.profile?.maternity === "pregnant" ? <p className="text-muted">{t("pregnantPaused")}</p>
            : <div><h2 className="display text-xl">{t("addCycle")}</h2><p className="mt-1 mb-4 text-muted">{t("addCycleText")}</p><Link className="btn-quiet" href={`/${lang}/cycle`}>{t("addCycle")}</Link></div>}
        </section>
        <WaterCard s={s} date={date} />
      </div>
    </div>
  );
}
