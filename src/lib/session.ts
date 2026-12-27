import { estimateMinutes } from "./duration.ts";
import type { Workout, WorkoutItem } from "./types.ts";

export type Step = { item: WorkoutItem; set: number; /** Which exercise of the workout this set belongs to. */ n: number };

/** One step per set. A short session does every exercise once. */
export const stepsOf = (items: WorkoutItem[], short: boolean): Step[] =>
  items.flatMap((item, n) => Array.from({ length: short ? 1 : item.sets }, (_, i) => ({ item, set: i + 1, n })));

/** Seconds for one set. Repetitions get four seconds each, as in the length of the workout. */
export const workSecs = (i: WorkoutItem) => i.secs || i.reps * 4;
/** The set to do after `idx`: the next one that is left, then any skipped earlier. -1 when all are done. */
export function nextLeft(steps: Step[], done: ReadonlySet<number>, idx: number) {
  const left = steps.flatMap((_, i) => (done.has(i) ? [] : [i]));
  return left.find((i) => i > idx) ?? left[0] ?? -1;
}
/** Pause between two sets. Changing to another exercise always leaves time to get into position. */
export const restBetween = (from: Step, to: Step) => Math.max(from.item.rest, to.n === from.n ? 0 : 10);

export const minutesOf = (steps: Step[]) => estimateMinutes(steps.map((s) => ({ ...s.item, sets: 1 })));

/** Dumbbell and machine exercises she finished sets of, with the number of sets, to note the weight afterwards. */
export function liftsOf(steps: Step[], done: ReadonlySet<number>, uses: (exercise: string) => boolean) {
  const sets = new Map<string, { exercise: string; reps: number; sets: number }>();
  steps.forEach(({ item }, i) => {
    if (!done.has(i) || !item.reps || !uses(item.exercise)) return;
    const seen = sets.get(item.exercise);
    if (seen) seen.sets++; else sets.set(item.exercise, { exercise: item.exercise, reps: item.reps, sets: 1 });
  });
  return [...sets.values()];
}

/** The program moves on when this was its next workout, however much of it she did. */
export const continuesProgram = (p: { week: string[]; weeks: number; done: number } | null, w: Pick<Workout, "_id">) =>
  !!p && p.done < p.week.length * p.weeks && p.week[p.done % p.week.length] === w._id;
