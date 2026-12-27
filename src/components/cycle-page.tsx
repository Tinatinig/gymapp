"use client";
import Link from "next/link";
import { useState } from "react";
import { cycleHistory, cycleInfo, ovulationDay, phaseOf, type Phase } from "@/lib/cycle";
import { addDays, diffDays, today, weekday } from "@/lib/dates";
import { dayName, formatDate, monthName } from "@/lib/i18n";
import { suitable } from "@/lib/plan";
import { FLOWS, MOODS, SYMPTOMS, type CheckIn } from "@/lib/state";
import { update, useStore, type State } from "@/lib/store";
import type { Workout, WorkoutType } from "@/lib/types";
import { useApp } from "./context";
import { CycleRing, PHASE_COLOR, PHASES } from "./cycle-ring";
import { nextPeriodText } from "./today";
import { Choices, Icon, LockPanel, PageHead, Skeleton } from "./ui";
import { WorkoutCard } from "./workout-bits";

const FOR_PHASE: Record<Phase, WorkoutType[]> = {
  menstrual: ["stretching", "yoga"], follicular: ["weights", "machines", "home", "cardio"], ovulatory: ["cardio", "weights", "machines", "home"], luteal: ["pilates", "yoga", "home"],
};
const toggle = (day: string) => update((s) => ({ periodDays: s.periodDays.includes(day) ? s.periodDays.filter((d) => d !== day) : [...s.periodDays, day].sort() }));
const note = (day: string, patch: Partial<CheckIn>) => update((s) => {
  const next: CheckIn = { ...(s.checkIns[day] ?? { symptoms: [] }), ...patch }, checkIns = { ...s.checkIns };
  if (next.flow || next.mood || next.symptoms.length) checkIns[day] = next; else delete checkIns[day];
  return { checkIns };
});

export function CyclePage({ workouts }: { workouts: Workout[] }) {
  const s = useStore();
  const { t } = useApp();
  return s ? <Inner s={s} workouts={workouts} /> : <Skeleton label={t("loading")} />;
}

/** Everything about one day: period, flow, mood and symptoms. Each tap is saved at once. */
function DayNotes({ s, day }: { s: State; day: string }) {
  const { t, lang } = useApp();
  const c = s.checkIns[day] ?? { symptoms: [] }, on = s.periodDays.includes(day);
  const options = <V extends (typeof MOODS)[number] | (typeof SYMPTOMS)[number] | (typeof FLOWS)[number]>(values: readonly V[]) => values.map((value) => ({ value, label: t(value) }));
  return (
    <section className="card grid content-start gap-5 p-6!" aria-labelledby="day-notes">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 id="day-notes" className="display text-xl">{t("howFeel")}</h2><p className="text-sm text-muted" aria-live="polite">{day === today() ? `${t("today")}, ` : ""}{formatDate(day, lang)}</p></div>
        <button className="chip" aria-pressed={on} onClick={() => toggle(day)}><span className={`size-3 rounded-full border-2 border-rose ${on ? "bg-rose" : ""}`} />{t("periodDay")}</button>
      </div>
      {on && <Choices label={t("flow")} value={c.flow ?? null} options={options(FLOWS)} onChange={(flow) => note(day, { flow: flow === c.flow ? undefined : flow })} />}
      <Choices label={t("mood")} value={c.mood ?? null} options={options(MOODS)} onChange={(mood) => note(day, { mood: mood === c.mood ? undefined : mood })} />
      <Choices multi label={t("symptoms")} value={c.symptoms} options={options(SYMPTOMS)} onChange={(symptoms) => note(day, { symptoms })} />
    </section>
  );
}

/** The last six finished cycles as bars; the darker part is the period. */
function History({ s }: { s: State }) {
  const { t, lang } = useApp();
  const all = cycleHistory(s.periodDays).slice(-6).reverse();
  const longest = Math.max(...all.map((c) => c.length)), shortest = Math.min(...all.map((c) => c.length));
  const counts = SYMPTOMS.map((k) => ({ k, n: Object.values(s.checkIns).filter((c) => c.symptoms.includes(k)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 3);
  return (
    <section className="card grid gap-x-10 gap-y-5 p-6! md:col-span-2 md:grid-cols-[1.6fr_1fr]" aria-labelledby="cycles">
      <div>
      <h2 id="cycles" className="display text-xl">{t("yourCycles")}</h2>
      {all.length ? <>
        <p className="text-sm text-muted">{shortest === longest ? t("nDays", { n: longest }) : t("shortestLongest", { a: shortest, b: longest })}</p>
        <ol className="mt-4 grid gap-3">{all.map((c) => (
          <li key={c.start} className="grid gap-1 text-sm">
            <span className="flex justify-between gap-3"><span className="text-muted">{formatDate(c.start, lang)}</span><span className="font-semibold tabular-nums">{t("nDays", { n: c.length })}</span></span>
            <span className="flex h-3 gap-0.5" style={{ width: `${(c.length / longest) * 100}%` }} title={`${t("menstrual")}: ${t("nDays", { n: c.period })}`}><span className="rounded-l-full bg-rose" style={{ width: `${(c.period / c.length) * 100}%` }} /><span className="flex-1 rounded-r-full bg-blush" /></span>
          </li>))}</ol>
        {all.filter((c) => c.length < 21 || c.length > 35).length > 1 && <p className="mt-4 rounded-2xl bg-sand px-4 py-3 text-sm">{t("seeDoctor")}</p>}
      </> : <p className="mt-2 text-muted">{t("cyclesEmpty")}</p>}
      </div>
      {counts.length > 0 && <div className="max-md:border-t max-md:border-line max-md:pt-4"><h3 className="text-sm text-muted">{t("often")}</h3><ul className="mt-1 text-sm">{counts.map(({ k, n }) => <li key={k} className="flex justify-between py-1"><span className="font-semibold">{t(k)}</span><span className="text-muted">{t("times", { n })}</span></li>)}</ul></div>}
    </section>
  );
}

function Inner({ s, workouts }: { s: State; workouts: Workout[] }) {
  const { t, lang, unlocked } = useApp();
  const now = today();
  const base = s.profile ?? { cycleLength: 28, periodLength: 5 };
  const pregnant = s.profile?.maternity === "pregnant";
  const info = pregnant ? null : cycleInfo(s.periodDays, base, now);
  const [offset, setOffset] = useState(0);
  const [day, setDay] = useState(now);
  const first = new Date(Date.UTC(+now.slice(0, 4), +now.slice(5, 7) - 1 + offset, 1)).toISOString().slice(0, 10);
  const count = new Date(Date.UTC(+first.slice(0, 4), +first.slice(5, 7), 0)).getUTCDate();
  const logged = new Set(s.periodDays);
  // When a period is late, the next one could start any day, so count from today.
  const next = info && (info.late ? now : info.next);
  /** What we expect on a day from today on: a period, ovulation, or nothing. */
  const expected = (d: string): Phase | null => {
    if (!info || !next || d < now || logged.has(d)) return null;
    const from = d >= next ? next : info.lastStart;
    const p = phaseOf((diffDays(from, d) % info.length) + 1, info.length, info.periodLength);
    return (p === "ovulatory" && !info.late) || (p === "menstrual" && d >= next) ? p : null;
  };
  let ovulation = info && addDays(info.lastStart, ovulationDay(info.length, info.periodLength) - 1);
  if (info && next && ovulation && ovulation < now) ovulation = addDays(next, ovulationDay(info.length, info.periodLength) - 1);
  const loggedToday = logged.has(now);
  const stats = info && ovulation ? [[t("nextPeriod"), formatDate(info.next, lang), nextPeriodText(info, t)], ...(info.late ? [] : [[t("ovulationEst"), formatDate(ovulation, lang), ""]]), [t("avgCycle"), t("nDays", { n: info.length }), ""]] : [];

  return (
    <>
      <PageHead title={t("cycle")} />
      <section className="card mb-4 grid items-center gap-x-10 gap-y-6 p-6! md:grid-cols-[auto_1fr] md:p-8!">
        {info ? <>
          <div className="mx-auto w-60 sm:w-64"><CycleRing info={info} t={t} /></div>
          <div className="min-w-0">
            <h2 className="display text-[1.75rem] sm:text-4xl">{info.late ? nextPeriodText(info, t) : t(info.phase)}</h2>
            <p className="mt-2 max-w-md text-muted">{t(info.late ? "about_late" : `about_${info.phase}`)}</p>
            <dl className="mt-5 grid gap-x-6 gap-y-3 border-t border-line pt-4 text-sm sm:grid-cols-3">{stats.map(([k, v, more]) => <div key={k} className="max-sm:flex max-sm:justify-between max-sm:gap-4"><dt className="text-muted">{k}</dt><dd className="max-sm:text-right"><span className="font-semibold">{v}</span>{more && !info.late && <span className="block text-muted">{more}</span>}</dd></div>)}</dl>
            <button className="btn mt-6 w-full sm:w-auto" disabled={loggedToday} onClick={() => toggle(now)}>{t(loggedToday ? "onPeriodToday" : "logToday")}</button>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted md:col-span-2">{PHASES.map((p) => <li key={p} className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: PHASE_COLOR[p] }} />{t(p)}</li>)}</ul>
        </> : <div className="grid justify-items-start gap-4 md:col-span-2"><p className="max-w-lg text-lg">{t(pregnant ? "pregnantPaused" : "addCycleText")}</p>{!pregnant && <button className="btn" disabled={loggedToday} onClick={() => toggle(now)}>{t(loggedToday ? "onPeriodToday" : "logToday")}</button>}</div>}
      </section>

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <section className="card" aria-label={t("cycle")}>
          <div className="mb-2 flex items-center justify-between">
            <button className="grid size-11 place-items-center rounded-full hover:bg-blush" aria-label={t("prevMonth")} onClick={() => setOffset(offset - 1)}><Icon name="back" /></button>
            <h2 className="display text-xl" aria-live="polite">{monthName(+first.slice(5, 7) - 1, lang)} {first.slice(0, 4)}</h2>
            <button className="grid size-11 place-items-center rounded-full hover:bg-blush" aria-label={t("nextMonth")} onClick={() => setOffset(offset + 1)}><Icon name="forward" /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted" aria-hidden="true">{[1, 2, 3, 4, 5, 6, 0].map((d) => <span key={d} className="py-1">{dayName(d, lang)}</span>)}</div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: count }, (_, i) => addDays(first, i)).map((d, i) => {
              const on = logged.has(d), soon = expected(d), noted = !!s.checkIns[d];
              const says = [formatDate(d, lang), on && t("logged"), soon && `${t(soon)}, ${t("predicted").toLowerCase()}`, noted && t("hasNote")].filter(Boolean).join(", ");
              return (
                <button key={d} disabled={d > now} aria-pressed={d === day} aria-current={d === now ? "date" : undefined} aria-label={says} onClick={() => setDay(d)}
                  style={i ? undefined : { gridColumnStart: ((weekday(d) + 6) % 7) + 1 }}
                  className={`relative mx-auto grid aspect-square w-full max-w-12 place-items-center rounded-full text-sm ${on ? "bg-rose font-semibold text-on" : soon === "menstrual" ? "border-2 border-dashed border-rose text-rose-deep" : soon ? "bg-peach text-ink" : d > now ? "text-muted" : "hover:bg-blush"} ${d === now ? "font-bold underline underline-offset-4" : ""} ${d === day ? "ring-2 ring-ink ring-offset-2 ring-offset-card" : ""}`}>
                  {i + 1}{noted && <span className={`absolute bottom-1 size-1 rounded-full ${on ? "bg-on" : "bg-ink"}`} />}
                </button>);
            })}
          </div>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
            {([["bg-rose", "logged"], ["border-2 border-dashed border-rose", "nextPeriod"], ["bg-peach", "ovulatory"]] as const).map(([c, k]) => <span key={k} className="flex items-center gap-2"><span className={`size-4 rounded-full ${c}`} />{t(k)}</span>)}
          </p>
          <p className="mt-2 text-sm text-muted">{t("calendarHint")}</p>
        </section>
        <DayNotes s={s} day={day} />
        <History s={s} />
      </div>
      {info && <section className="mt-8" aria-labelledby="tips"><h2 id="tips" className="display mb-2 text-2xl">{t("phaseTips")}</h2>
        {unlocked ? <><p className="mb-4 max-w-2xl text-muted">{t(`tip_${info.phase}`)}</p><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{(s.profile ? suitable(s.profile, workouts) : workouts).filter((w) => FOR_PHASE[info.phase].includes(w.type)).slice(0, 3).map((w) => <WorkoutCard key={w._id} {...{ w, lang, t }} />)}</div></> : <LockPanel t={t} lang={lang} />}
      </section>}
      <p className="mt-6 text-sm text-muted">{t("cycleDisclaimer")}</p>
      {!s.profile && <Link className="btn-quiet mt-6" href={`/${lang}/onboarding`}>{t("start")}</Link>}
    </>
  );
}
