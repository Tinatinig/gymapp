import { addDays, weekday } from "./dates.ts";
export const mondayOf = (d: string) => addDays(d, -((weekday(d) + 6) % 7));
/** Consecutive weeks with a workout. The current week only counts once it has one, and never breaks the streak. */
export function weekStreak(dates: string[], now: string) {
  const weeks = new Set(dates.map(mondayOf));
  let w = mondayOf(now), n = 0;
  if (!weeks.has(w)) w = addDays(w, -7);
  while (weeks.has(w)) { n++; w = addDays(w, -7); }
  return n;
}

/** Totals for each of the last `n` weeks, oldest first, ending with the current one. */
export const weeklyTotals = (logs: { date: string; minutes: number }[], now: string, n: number) =>
  Array.from({ length: n }, (_, i) => addDays(mondayOf(now), (i - n + 1) * 7)).map((monday) => {
    const week = logs.filter((l) => mondayOf(l.date) === monday);
    return { monday, count: week.length, minutes: week.reduce((a, l) => a + l.minutes, 0) };
  });
export const MILESTONES = [1, 5, 10, 25, 50, 75, 100];
/** The next round number of workouts to reach; every 50 after the first hundred. */
export const nextMilestone = (total: number) => MILESTONES.find((m) => m > total) ?? (Math.floor(total / 50) + 1) * 50;

/** One glass of water, in millilitres. */
export const GLASS_ML = 200;
export const toMl = (glasses = 0) => Math.round(glasses * GLASS_ML);
/** Average over the days with water logged, so an unopened app does not count as a dry day. */
export function averageMl(glasses: (number | undefined)[]) {
  const logged = glasses.filter((n): n is number => !!n);
  return logged.length ? Math.round(toMl(logged.reduce((a, n) => a + n, 0)) / logged.length / 10) * 10 : 0;
}

/** The heaviest set of each day, oldest first. */
export function bestPerDay<S extends { date: string; kg: number }>(sets: S[]): S[] {
  const days = new Map<string, S>();
  for (const s of sets) if (s.kg > (days.get(s.date)?.kg ?? -1)) days.set(s.date, s);
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}
