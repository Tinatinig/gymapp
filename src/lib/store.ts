"use client";
import { useSyncExternalStore } from "react";
import type { Profile } from "./plan";
import { defaultReminders, type ReminderSettings } from "./reminders";
import type { L, WorkoutType } from "./types";

export type Log = { id: string; date: string; workoutId: string; title: L; type: WorkoutType; minutes: number };
export type BodyEntry = { date: string; kg: number; waist?: number; hips?: number };
export type Lift = { date: string; exercise: string; name: L; kg: number; reps: number };
export type ActiveProgram = { id: string; title: L; week: string[]; weeks: number; done: number };
export type State = {
  profile: Profile | null; periodDays: string[]; logs: Log[]; water: Record<string, number>; waterGoal: number;
  body: BodyEntry[]; lifts: Lift[]; reminders: ReminderSettings; push: boolean; program: ActiveProgram | null;
};

const KEY = "nami:v1";
const empty: State = {
  profile: null, periodDays: [], logs: [], water: {}, waterGoal: 8, body: [], lifts: [],
  reminders: defaultReminders, push: false, program: null,
};
let cache: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (cache) return cache;
  try {
    cache = { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    cache = empty;
  }
  return cache!;
}
function subscribe(fn: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) { cache = null; fn(); }
  };
  listeners.add(fn);
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(fn); window.removeEventListener("storage", onStorage); };
}
export function update(patch: Partial<State> | ((s: State) => Partial<State>)) {
  const s = read();
  cache = { ...s, ...(typeof patch === "function" ? patch(s) : patch) };
  localStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((f) => f());
}
export function clearAll() {
  localStorage.removeItem(KEY);
  cache = null;
  listeners.forEach((f) => f());
}
/** Null while rendering on the server and during hydration, so date-based UI only runs in the browser. */
export const useStore = () => useSyncExternalStore<State | null>(subscribe, read, () => null);
