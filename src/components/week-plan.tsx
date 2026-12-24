"use client";
import Link from "next/link";
import { dayName } from "@/lib/i18n";
import { GYM_DAYS, weeklyPlan } from "@/lib/plan";
import { useStore } from "@/lib/store";
import type { Workout } from "@/lib/types";
import { useApp } from "./context";
import { Icon, LockPanel, PageHead, Skeleton } from "./ui";
import { WorkoutCard } from "./workout-bits";
export function WeekPlan({ workouts }: { workouts: Workout[] }) {
  const { t, lang, unlocked } = useApp();
  const s = useStore();
  if (!s) return <Skeleton label={t("loading")} />;
  const plan = s.profile && unlocked ? weeklyPlan(s.profile, workouts) : [];
  return (
    <>
      <PageHead title={t("weeklyPlan")} text={t("weeklyPlanText")} back={`/${lang}/workouts`} backLabel={t("workouts")} />
      {!s.profile ? <Link className="btn" href={`/${lang}/onboarding`}>{t("start")}</Link> : !unlocked ? <div className="grid gap-4">
        <LockPanel t={t} lang={lang} />
        <ul className="grid gap-2" aria-hidden="true">{(GYM_DAYS[s.profile.days] ?? []).map((d) => <li key={d} className="card flex items-center gap-4 text-muted"><span className="w-10 font-semibold">{dayName(d, lang)}</span><span className="h-3 flex-1 rounded-full bg-line" /><Icon name="lock" size={18} /></li>)}</ul>
      </div> : plan.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{plan.map(({ day, workout }) => <WorkoutCard key={day} w={workout} lang={lang} t={t} note={`${dayName(day, lang)}, ${workout.minutes} ${t("min")}`} />)}</div> : <p>{t("noPlan")}</p>}
    </>
  );
}
