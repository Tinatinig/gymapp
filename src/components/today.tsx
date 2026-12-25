"use client";
import Link from "next/link";
import { cycleInfo, type CycleInfo } from "@/lib/cycle";
import { noteFor, periodSnacks } from "@/lib/cycle-notes";
import { addDays, weekday } from "@/lib/dates";
import { dayName, formatDate, type T } from "@/lib/i18n";
import { suitable, weeklyPlan } from "@/lib/plan";
import { useStore, useToday, type State } from "@/lib/store";
import type { Lang, Workout } from "@/lib/types";
import { useApp } from "./context";
import { CycleRing, RingDays } from "./cycle-ring";
import { Cover, WorkoutPhoto } from "./media";
import { Icon, Skeleton } from "./ui";
import { WaterCard } from "./water";

export function nextPeriodText(info: CycleInfo, t: T) {
  return info.late ? t("lateBy", { n: info.late }) : info.daysToNext === 0 ? t("expectedToday") : t("inDays", { n: info.daysToNext });
}

function Welcome({ s, date }: { s: State; date: string }) {
  const { t, lang } = useApp();
  return (
    <>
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
    <div className="mx-auto mt-10 max-w-md"><WaterCard s={s} date={date} /></div>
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

export function Today({ workouts }: { workouts: Workout[] }) {
  const s = useStore();
  const { t, lang, unlocked } = useApp();
  const date = useToday();
  if (!s) return <Skeleton label={t("loading")} />;
  if (!s.profile && !s.program && !s.logs.length) return <Welcome s={s} date={date} />;
  const pick = pickToday(s, workouts, date, unlocked, t, lang);
  const done = s.logs.find((l) => l.date === date);
  const info = s.profile?.maternity === "pregnant" ? null : cycleInfo(s.periodDays, s.profile ?? { cycleLength: 28, periodLength: 5 }, date);
  const note = info && noteFor(info);
  const monday = addDays(date, -((weekday(date) + 6) % 7));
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
    </div>
  );
}
