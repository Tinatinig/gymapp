"use client";
import Link from "next/link";
import { useState } from "react";
import { cycleInfo, phaseOf, type Phase } from "@/lib/cycle";
import { addDays, diffDays, today, weekday } from "@/lib/dates";
import { dayName, formatDate, monthName } from "@/lib/i18n";
import { suitable } from "@/lib/plan";
import { update, useStore, type State } from "@/lib/store";
import type { Workout, WorkoutType } from "@/lib/types";
import { useApp } from "./context";
import { CycleRing, PHASE_COLOR, PHASES } from "./cycle-ring";
import { nextPeriodText } from "./today";
import { Icon, LockPanel, PageHead, Skeleton } from "./ui";
import { WorkoutCard } from "./workout-bits";

const FOR_PHASE: Record<Phase, WorkoutType[]> = {
  menstrual: ["stretching", "yoga"], follicular: ["weights", "home", "cardio"], ovulatory: ["cardio", "weights", "home"], luteal: ["pilates", "yoga", "home"],
};
const toggle = (day: string) => update((s) => ({ periodDays: s.periodDays.includes(day) ? s.periodDays.filter((d) => d !== day) : [...s.periodDays, day].sort() }));

export function CyclePage({ workouts }: { workouts: Workout[] }) {
  const s = useStore();
  const { t } = useApp();
  return s ? <Inner s={s} workouts={workouts} /> : <Skeleton label={t("loading")} />;
}

function Inner({ s, workouts }: { s: State; workouts: Workout[] }) {
  const { t, lang, unlocked } = useApp();
  const now = today();
  const base = s.profile ?? { cycleLength: 28, periodLength: 5 };
  const pregnant = s.profile?.maternity === "pregnant";
  const info = pregnant ? null : cycleInfo(s.periodDays, base, now);
  const [offset, setOffset] = useState(0);
  const first = new Date(Date.UTC(+now.slice(0, 4), +now.slice(5, 7) - 1 + offset, 1)).toISOString().slice(0, 10);
  const count = new Date(Date.UTC(+first.slice(0, 4), +first.slice(5, 7), 0)).getUTCDate();
  const logged = new Set(s.periodDays);
  // When a period is late, the next one could start any day, so count from today.
  const next = info && (info.late ? now : info.next);
  const predicted = (d: string) => {
    if (!info || !next || d < next || logged.has(d)) return null;
    const p = phaseOf((diffDays(next, d) % info.length) + 1, info.length, info.periodLength);
    return p === "menstrual" ? p : null;
  };
  const loggedToday = logged.has(now);

  return (
    <>
      <PageHead title={t("cycle")} />
      <div className="grid items-start gap-4 md:grid-cols-[1fr_1.3fr]">
        <section className="card grid justify-items-center gap-4 p-6! text-center">
          {info ? <>
            <CycleRing info={info} t={t} />
            <ul className="grid w-full grid-cols-2 gap-2 text-left text-sm">{PHASES.map((p) => <li key={p} className={`flex items-center gap-2 ${p === info.phase ? "font-semibold" : "text-muted"}`}><span className="size-3 shrink-0 rounded-full" style={{ background: PHASE_COLOR[p] }} />{t(p)}</li>)}</ul>
            <dl className="grid w-full grid-cols-2 gap-2 border-t border-line pt-4 text-left text-sm">
              <div><dt className="text-muted">{t("nextPeriod")}</dt><dd className="font-semibold">{formatDate(info.next, lang)}</dd><dd>{nextPeriodText(info, t)}</dd></div>
              <div><dt className="text-muted">{t("avgCycle")}</dt><dd className="font-semibold">{info.length} {t("daysUnit")}</dd></div>
            </dl></> : <p className="text-muted">{t(pregnant ? "pregnantPaused" : "addCycleText")}</p>}
          <button className="btn w-full" disabled={loggedToday} onClick={() => toggle(now)}>{t(loggedToday ? "onPeriodToday" : "logToday")}</button>
        </section>

        <section className="card" aria-label={t("cycle")}>
          <div className="mb-2 flex items-center justify-between">
            <button className="grid size-11 place-items-center rounded-full hover:bg-blush" aria-label={t("prevMonth")} onClick={() => setOffset(offset - 1)}><Icon name="back" /></button>
            <h2 className="display text-xl" aria-live="polite">{monthName(+first.slice(5, 7) - 1, lang)} {first.slice(0, 4)}</h2>
            <button className="grid size-11 place-items-center rounded-full hover:bg-blush" aria-label={t("nextMonth")} onClick={() => setOffset(offset + 1)}><Icon name="forward" /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted" aria-hidden="true">{[1, 2, 3, 4, 5, 6, 0].map((d) => <span key={d} className="py-1">{dayName(d, lang)}</span>)}</div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: count }, (_, i) => addDays(first, i)).map((d, i) => {
              const on = logged.has(d), soon = !on && predicted(d);
              return (
                <button key={d} disabled={d > now} aria-pressed={on} aria-label={`${formatDate(d, lang)}${on ? `, ${t("logged")}` : soon ? `, ${t("predicted")}` : ""}`} onClick={() => toggle(d)}
                  style={i ? undefined : { gridColumnStart: ((weekday(d) + 6) % 7) + 1 }}
                  className={`mx-auto grid aspect-square w-full max-w-12 place-items-center rounded-full text-sm ${on ? "bg-rose font-semibold text-white" : soon ? "border-2 border-dashed border-rose text-rose-deep" : d > now ? "text-muted" : "hover:bg-blush"} ${d === now ? "ring-2 ring-ink ring-offset-2" : ""}`}>{i + 1}</button>);
            })}
          </div>
          <p className="mt-4 flex flex-wrap gap-4 text-sm text-muted"><span className="flex items-center gap-2"><span className="size-4 rounded-full bg-rose" />{t("logged")}</span><span className="flex items-center gap-2"><span className="size-4 rounded-full border-2 border-dashed border-rose" />{t("predicted")}</span></p>
          <p className="mt-2 text-sm text-muted">{t("calendarHint")}</p>
        </section>
      </div>
      <p className="mt-4 text-sm text-muted">{t("cycleDisclaimer")}</p>

      {info && <section className="mt-8"><h2 className="display mb-4 text-2xl">{t("phaseTips")}</h2>
        {unlocked ? <><p className="mb-4 max-w-2xl">{t(`tip_${info.phase}`)}</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{(s.profile ? suitable(s.profile, workouts) : workouts).filter((w) => FOR_PHASE[info.phase].includes(w.type)).slice(0, 3).map((w) => <WorkoutCard key={w._id} {...{ w, lang, t }} />)}</div></>
          : <LockPanel t={t} lang={lang} />}
      </section>}
      {!s.profile && <Link className="btn-quiet mt-6" href={`/${lang}/onboarding`}>{t("start")}</Link>}
    </>
  );
}
