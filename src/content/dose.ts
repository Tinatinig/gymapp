import type { WorkoutItem } from "../lib/types.ts";

export const reps = (exercise: string, sets: number, n: number, rest = 30): WorkoutItem => ({ exercise, sets, reps: n, secs: 0, rest });
export const hold = (exercise: string, sets: number, secs: number, rest = 10): WorkoutItem => ({ exercise, sets, reps: 0, secs, rest });
