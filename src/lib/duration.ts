import type { WorkoutItem } from "./types.ts";

/** About 4 seconds per rep, plus the rests. */
export const secondsOf = (items: WorkoutItem[]) => items.reduce((sum, i) => sum + i.sets * ((i.secs || i.reps * 4) + i.rest), 0);
/** Rough session length. */
export const estimateMinutes = (items: WorkoutItem[]) => Math.max(1, Math.round(secondsOf(items) / 60));
