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
