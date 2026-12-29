"use client";
import Link from "next/link";
import { useState } from "react";
import { cycleInfo } from "@/lib/cycle";
import { noteFor, periodSnacks } from "@/lib/cycle-notes";
import { addDays, weekday } from "@/lib/dates";
import { dayName, formatDate } from "@/lib/i18n";
import { MOODS, type CheckIn } from "@/lib/state";
import { update, type State } from "@/lib/store";
import type { Workout } from "@/lib/types";
import { ChallengeToday } from "./challenges";
import { useApp } from "./context";
import { CycleRing } from "./cycle-ring";
import { MamaLink } from "./mama";
import { Cover, WorkoutPhoto } from "./media";
import { nextPeriodText, pickToday } from "./today";
import { Choices, Icon } from "./ui";
import { WaterCard } from "./water";

export const noteDay = (day: string, patch: Partial<CheckIn>) => update((s) => {
  const next: CheckIn = { ...(s.checkIns[day] ?? { symptoms: [] }), ...patch }, checkIns = { ...s.checkIns };
  if (next.flow || next.mood || next.symptoms.length) checkIns[day] = next; else delete checkIns[day];
  return { checkIns };
});

/** Her cycle on any day. After today it counts on from the period we expect next. */
function cycleOn(s: State, day: string, now: string) {
  if (s.profile?.maternity === "pregnant") return null;
  const base = s.profile ?? { cycleLength: 28, periodLength: 5 }, info = cycleInfo(s.periodDays, base, now);
  if (day <= now) return cycleInfo(s.periodDays, base, day);
  if (!info || info.late || day < info.next) return info && !info.late ? cycleInfo(s.periodDays, base, day) : info;
  return cycleInfo([...s.periodDays, info.next], base, day);
}

/** One week to tap through, and everything about the day she picks: the workout, water, mood and cycle. */
export function Day({ s, now, workouts }: { s: State; now: string; workouts: Workout[] }) {
  const { t, lang, unlocked, locked } = useApp();
  // Until she picks a day it is today, also after midnight.
  const [picked, setPicked] = useState<string | null>(null);
  const day = picked ?? now, monday = addDays(day, -((weekday(day) + 6) % 7)), week = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const pick = (d: string) => setPicked(d === now ? null : d);
  const logOn = (d: string) => s.logs.find((l) => l.date === d);
  /** Half for the workout, half for water. */
  const share = (d: string) => (+!!logOn(d) + Math.min(1, (s.water[d] ?? 0) / s.waterGoal)) / 2;
  const log = logOn(day), plan = day >= now ? pickToday(s, workouts, day, unlocked, locked, t, lang) : null;
  const info = cycleOn(s, day, now), note = info && noteFor(info), mood = s.checkIns[day]?.mood;
  const trained = s.logs.filter((l) => l.date >= monday && l.date <= now).length, goal = s.profile?.days ?? 3;
  const arrow = "grid size-11 shrink-0 place-items-center rounded-full hover:bg-blush", row = "flex min-h-24 grow flex-wrap items-center gap-x-4 gap-y-3 py-4 sm:flex-nowrap";
  const thumb = "h-16 w-16! shrink-0 rounded-2xl sm:h-20 sm:w-28!";
  return (
    <section aria-labelledby="day-h" className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
        <h2 id="day-h" aria-live="polite" className="display text-3xl sm:text-4xl">{day === now ? t("yourDay") : `${dayName(weekday(day), lang)}, ${formatDate(day, lang)}`}</h2>
        {picked ? <button type="button" className="min-h-11 text-sm font-semibold text-rose" onClick={() => setPicked(null)}>{t("backToday")}</button>
          : <Link href={`/${lang}/plan`} className="inline-flex min-h-11 items-center text-sm font-semibold text-rose">{t("weeklyPlan")}</Link>}
      </div>
      <div className="card mb-4 flex items-center gap-1 px-1! py-2! sm:px-3!">
        <button type="button" className={`${arrow} max-sm:hidden`} aria-label={t("prevWeek")} onClick={() => pick(addDays(day, -7))}><Icon name="back" /></button>
        <ol className="grid flex-1 grid-cols-7">{week.map((d) => { const on = d === day, done = share(d); return (
          <li key={d}><button type="button" aria-pressed={on} aria-current={d === now ? "date" : undefined} aria-label={`${formatDate(d, lang)}, ${t("dayShare", { n: Math.round(done * 100) })}`} onClick={() => pick(d)}
            className={`mx-auto flex w-full max-w-20 flex-col items-center gap-1.5 rounded-3xl py-2.5 text-xs transition-colors sm:text-sm ${on ? "bg-rose font-semibold text-on" : d === now ? "font-semibold text-rose hover:bg-blush" : "text-muted hover:bg-blush"}`}>
            {dayName(weekday(d), lang)}
            <span className="relative grid size-9 place-items-center text-sm font-semibold tabular-nums sm:size-11 sm:text-base"><svg viewBox="0 0 44 44" aria-hidden="true" className="absolute inset-0 -rotate-90" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"><circle cx="22" cy="22" r="19.5" opacity=".22" />{done > 0 && <circle cx="22" cy="22" r="19.5" pathLength="1" strokeDasharray={`${done} 1`} className="transition-[stroke-dasharray] duration-500 motion-reduce:transition-none" />}</svg>
              <span className={on || d === now ? "" : "text-ink"}>{+d.slice(8)}</span></span>
          </button></li>); })}</ol>
        <button type="button" className={`${arrow} max-sm:hidden`} aria-label={t("nextWeek")} onClick={() => pick(addDays(day, 7))}><Icon name="forward" /></button>
      </div>

      <div className={`grid grid-cols-1 gap-4 ${day > now ? "" : "md:grid-cols-[1.35fr_1fr]"}`}>
        <div className="card flex flex-col divide-y divide-line px-5! py-1! sm:px-7!">
          <div className={row}>
            {log ? <><Cover name={log.type} className={thumb} /><p className="min-w-0 flex-1"><span className="block text-lg font-semibold">{log.title[lang]}</span><span className="text-sm text-muted">{log.minutes} {t("min")}</span></p><span className="grid size-11 shrink-0 place-items-center rounded-full bg-sage-deep text-on"><Icon name="check" /><span className="sr-only">{t("doneDay")}</span></span></>
              : plan ? <><WorkoutPhoto w={plan.w} className={thumb} /><p className="min-w-0 flex-1"><span className="block text-lg leading-snug font-semibold">{plan.w.title[lang]}</span><span className="text-sm text-muted">{plan.w.minutes} {t("min")}. {plan.label}</span></p><Link href={`/${lang}/workouts/${plan.w._id}`} className={`${day === now ? "btn" : "btn-quiet"} shrink-0 max-sm:w-full`}>{t(day === now ? "start2" : "view")}</Link></>
              : <><Cover name="stretching" className={thumb} /><p className="min-w-0 flex-1"><span className="block text-lg font-semibold">{t(day < now ? "dayNone" : "restDay")}</span>{day >= now && <span className="text-sm text-muted">{t("restDayAny")}</span>}</p></>}
          </div>
          {day === now && <ChallengeToday s={s} now={now} />}
          {day <= now && <div className="flex grow flex-col justify-center gap-3 py-5"><h3 className="text-lg font-semibold">{t("howFeel")}</h3>
            <Choices hideLabel label={t("mood")} value={mood ?? null} options={MOODS.map((value) => ({ value, label: t(value) }))} onChange={(m) => noteDay(day, { mood: m === mood ? undefined : m })} /></div>}
          {monday <= now && now <= week[6] && <div className="flex grow flex-col justify-center gap-2 py-5"><div className="flex flex-wrap items-baseline justify-between gap-x-4"><h3 className="text-lg font-semibold">{t("thisWeek")}</h3><p className="text-sm text-muted">{trained >= goal ? t("weekDone") : t("weekLeft", { n: goal - trained })}</p></div>
            <span aria-hidden="true" className="flex gap-1.5">{Array.from({ length: goal }, (_, i) => <span key={i} className={`h-2.5 flex-1 rounded-full ${i < trained ? "bg-sage-deep" : "bg-line"}`} />)}</span></div>}
        </div>
        {day <= now && <WaterCard key={day} s={s} date={day} />}
      </div>

      {s.profile && s.profile.maternity !== "none" && <div className="mt-4"><MamaLink s={s} now={now} /></div>}
      {s.profile?.maternity !== "pregnant" && <section className="card mt-4 sm:p-7!" aria-label={t("cycle")}>
        {info && note ? <div className="grid grid-cols-1 items-center gap-x-8 gap-y-5 md:grid-cols-2">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6"><CycleRing compact info={info} t={t} /><div className="min-w-0 flex-1 basis-36"><h3 className="display text-xl sm:text-2xl">{t(info.phase)}</h3><p className="mt-1 text-sm text-muted">{t("nextPeriod")}: {day === now ? nextPeriodText(info, t) : formatDate(info.next, lang)}</p><Link className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose" href={`/${lang}/cycle`}>{t("cycle")}<Icon name="forward" size={16} /></Link></div></div>
          <div className="grid gap-4"><p>{t(note === "late" ? "about_late" : `feel_${note}`)}</p>
            {!log && plan && <div className="border-t border-line pt-4"><h4 className="font-semibold">{t("beforeWorkout")}</h4><p className="mt-1 text-ink/80">{t(s.profile?.maternity === "postpartum" ? "maternityWarn" : `train_${note}`)}</p></div>}</div>
          {info.phase === "menstrual" && <div className="border-t border-line pt-5 md:col-span-2">
            <h4 className="font-semibold">{t("snacksTitle")}</h4><p className="mt-1 text-sm text-muted">{t("snacksText")}</p>
            <ul className="mt-3 grid gap-x-8 gap-y-3 md:grid-cols-3">{periodSnacks(info.day, s.profile).map((id) => <li key={id}><span className="font-medium">{t(`sn_${id}`)}</span><span className="block text-sm text-muted">{t(`sw_${id}`)}</span></li>)}</ul>
          </div>}</div>
          : <div className="flex flex-wrap items-center justify-between gap-4"><div><h3 className="display text-xl">{t("addCycle")}</h3><p className="mt-1 text-muted">{t("addCycleText")}</p></div><Link className="btn-quiet" href={`/${lang}/cycle`}>{t("addCycle")}</Link></div>}
      </section>}
    </section>
  );
}
