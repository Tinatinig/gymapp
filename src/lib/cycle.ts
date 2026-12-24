import { addDays, diffDays } from "./dates.ts";

export type Phase = "menstrual" | "follicular" | "ovulatory" | "luteal";
export type CycleInfo = {
  lastStart: string; day: number; length: number; periodLength: number;
  phase: Phase; next: string; daysToNext: number; late: number;
};

/** Groups logged days into periods. A gap of up to two unlogged days stays in the same period. */
export function periods(days: string[]) {
  const out: { start: string; end: string }[] = [];
  for (const d of [...new Set(days)].sort()) {
    const last = out.at(-1);
    if (last && diffDays(last.end, d) <= 3) last.end = d;
    else out.push({ start: d, end: d });
  }
  return out;
}

/** Finished cycles, oldest first. Gaps outside 18 to 60 days usually mean a period was not logged. */
export function cycleHistory(days: string[]) {
  const all = periods(days);
  return all.slice(1).map((p, i) => ({ start: all[i].start, length: diffDays(all[i].start, p.start), period: diffDays(all[i].start, all[i].end) + 1 })).filter((c) => c.length >= 18 && c.length <= 60);
}

/** Average of the last six recorded cycles; falls back to what the user told us. */
export function cycleLength(days: string[], fallback: number) {
  const gaps = cycleHistory(days).map((c) => c.length).slice(-6);
  return gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : fallback;
}

/** Day of the cycle on which ovulation is most likely. */
export const ovulationDay = (length: number, periodLength: number) => Math.max(periodLength + 2, length - 14);

export function phaseOf(day: number, length: number, periodLength: number): Phase {
  if (day <= periodLength) return "menstrual";
  const ovulation = ovulationDay(length, periodLength);
  if (day < ovulation - 1) return "follicular";
  return day <= ovulation + 1 ? "ovulatory" : "luteal";
}

export function cycleInfo(days: string[], fallback: { cycleLength: number; periodLength: number }, now: string): CycleInfo | null {
  const last = periods(days.filter((d) => d <= now)).at(-1);
  if (!last) return null;
  const length = cycleLength(days, fallback.cycleLength);
  const day = diffDays(last.start, now) + 1;
  const next = addDays(last.start, length);
  const daysToNext = diffDays(now, next);
  return {
    lastStart: last.start, day, length, periodLength: fallback.periodLength, next, daysToNext, late: Math.max(0, -daysToNext),
    phase: days.includes(now) ? "menstrual" : phaseOf(day, length, fallback.periodLength),
  };
}
