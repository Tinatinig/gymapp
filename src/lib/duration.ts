import type { WorkoutItem } from "./types.ts";

/** Rough session length: about 4 seconds per rep, plus the rests. */
export function estimateMinutes(items: WorkoutItem[]) {
  const secs = items.reduce((sum, i) => sum + i.sets * ((i.secs || i.reps * 4) + i.rest), 0);
  return Math.max(1, Math.round(secs / 60));
}
