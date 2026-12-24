"use client";
import Link from "next/link";
import { cycleInfo, type CycleInfo } from "@/lib/cycle";
import { addDays, today, weekday } from "@/lib/dates";
import { dayName, formatDate, type T } from "@/lib/i18n";
import { suitable, weeklyPlan } from "@/lib/plan";
import { update, useStore, type State } from "@/lib/store";
import type { Lang, Workout } from "@/lib/types";
import { useApp } from "./context";
import { CycleRing } from "./cycle-ring";
import { Icon, Photo, Skeleton } from "./ui";

export function nextPeriodText(info: CycleInfo, t: T) {
  return info.late ? t("lateBy", { n: info.late }) : info.daysToNext === 0 ? t("expectedToday") : t("inDays", { n: info.daysToNext });
}

function Welcome() {
  const { t, lang } = useApp();
  const pic = (id: string) => [`/exercises/${id}-0.jpg`, `/exercises/${id}-1.jpg`];
  return (
    <section className="grid items-center gap-8 py-4 md:grid-cols-2 md:py-12">
      <div>
        <h1 className="display text-4xl sm:text-5xl">{t("tagline")}</h1>
        <p className="mt-4 max-w-md text-lg text-muted">{t("welcomeText")}</p>
        <div className="mt-6 flex flex-wrap gap-3"><Link className="btn" href={`/${lang}/onboarding`}>{t("start")}</Link><Link className="btn-quiet" href={`/${lang}/workouts`}>{t("browseFirst")}</Link></div>
        <p className="mt-3">{t("haveAccount")} <Link className="inline-flex min-h-11 items-center font-semibold text-rose" href={`/${lang}/sign-in`}>{t("signIn")}</Link></p>
        <p className="text-sm text-muted">{t("localNote")}</p>
      </div>
      <Photo images={pic("Dead_Bug")} alt="" missing="" className="rounded-[2rem]" />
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

export function WaterCard({ s, date }: { s: State; date: string }) {
  const { t } = useApp();
  const n = s.water[date] ?? 0;
  const set = (v: number) => update((s) => ({ water: { ...s.water, [date]: Math.min(30, Math.max(0, v)) } }));
  return (
    <section className="card" aria-labelledby="water-h">
      <div className="flex items-center justify-between gap-3">
        <div><h2 id="water-h" className="font-semibold">{t("water")}</h2><p className="text-sm text-muted" aria-live="polite">{t("glasses", { n, goal: s.waterGoal })}</p></div>
        <div className="flex gap-2">
          <button className="btn-quiet size-11 p-0!" aria-label={t("removeGlass")} disabled={!n} onClick={() => set(n - 1)}><Icon name="minus" /></button>
          <button className="btn size-11 p-0!" aria-label={t("addGlass")} onClick={() => set(n + 1)}><Icon name="plus" /></button>
        </div>
      </div>
      <div className="mt-4 flex gap-1" aria-hidden="true">{Array.from({ length: s.waterGoal }, (_, i) => <span key={i} className={`h-9 flex-1 rounded-md rounded-b-xl transition-colors ${i < n ? "bg-[#5b8fa8]" : "bg-line"}`} />)}</div>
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
  return (
    <div className="grid gap-4 md:grid-cols-[1.35fr_1fr]">
      <h1 className="display text-3xl md:col-span-2">{t("hello")}, {formatDate(date, lang)}</h1>
      <div className="grid content-start gap-4">
        <section className="card grid gap-3 bg-blush! p-6!" aria-labelledby="tw">
          <h2 id="tw" className="text-sm font-semibold text-rose-deep">{done ? t("doneToday") : t("todaysWorkout")}</h2>
          {done ? <p className="display text-2xl">{t("doneTodayText", { title: done.title[lang], min: done.minutes })}</p> : pick ? (
            <>
              <p className="display text-3xl">{pick.w.title[lang]}</p>
              <p className="text-ink/75">{pick.w.summary[lang]}</p>
              <p className="text-sm text-ink/75">{pick.w.minutes} {t("min")}, {t(pick.w.level)}. {pick.label}</p>
              <Link href={`/${lang}/workouts/${pick.w._id}`} className="btn mt-1 justify-self-start">{t("startWorkout")}</Link>
            </>
          ) : <><p className="display text-3xl">{t("restDay")}</p><p>{t("restDayText")}</p><Link href={`/${lang}/workouts`} className="btn-quiet justify-self-start">{t("browseFirst")}</Link></>}
        </section>
        <WaterCard s={s} date={date} />
        <section className="card" aria-labelledby="wk">
          <div className="flex items-center justify-between"><h2 id="wk" className="font-semibold">{t("thisWeek")}</h2><Link href={`/${lang}/plan`} className="inline-flex min-h-11 items-center text-sm font-semibold text-rose">{t("weeklyPlan")}</Link></div>
          <ol className="mt-1 grid grid-cols-7 gap-1 text-center text-xs text-muted">
            {Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((d) => {
              const hit = s.logs.some((l) => l.date === d);
              return <li key={d}>{dayName(weekday(d), lang)}<span className={`mx-auto mt-1 grid size-9 place-items-center rounded-full ${hit ? "bg-sage-deep text-white" : d === date ? "border-2 border-ink text-ink" : "bg-line/60"}`}>{hit ? <Icon name="check" size={18} /> : +d.slice(8)}</span></li>;
            })}
          </ol>
        </section>
      </div>
      <section className="card grid content-start justify-items-center gap-4 p-6! text-center">
        {info ? <><CycleRing info={info} t={t} /><p><span className="block font-semibold">{t("nextPeriod")}</span><span className="text-muted">{nextPeriodText(info, t)}</span></p><Link className="btn-quiet" href={`/${lang}/cycle`}>{t("cycle")}</Link></>
          : s.profile?.maternity === "pregnant" ? <p className="text-muted">{t("pregnantPaused")}</p>
          : <><h2 className="display text-2xl">{t("addCycle")}</h2><p className="text-muted">{t("addCycleText")}</p><Link className="btn-quiet" href={`/${lang}/cycle`}>{t("addCycle")}</Link></>}
      </section>
    </div>
  );
}
