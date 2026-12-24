import type { Level, Workout, WorkoutType } from "./types.ts";

export type Goal = "lose" | "maintain" | "gain" | "flexibility";
export type Profile = {
  goal: Goal; level: Level; days: number; equipment: string[];
  age: number; height: number; weight: number;
  cycleLength: number; periodLength: number; maternity: "none" | "pregnant" | "postpartum";
  diet: "any" | "vegetarian" | "vegan"; allergies: string[];
};

export const GYM_DAYS: Record<number, number[]> = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 6], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };

const ROTATION: Record<Goal, WorkoutType[]> = {
  lose: ["cardio", "weights", "pilates", "cardio", "home", "stretching"],
  maintain: ["pilates", "weights", "yoga", "cardio", "home", "stretching"],
  gain: ["weights", "home", "weights", "pilates", "weights", "stretching"],
  flexibility: ["yoga", "pilates", "stretching", "yoga", "home", "stretching"],
};
const rank: Record<Level, number> = { beginner: 0, intermediate: 1, advanced: 2 };

/** Workouts she can do: right stage, level and equipment. A mat is always assumed. */
export function suitable(p: Profile, all: Workout[]) {
  return all.filter((w) => {
    if (p.maternity === "pregnant") return w.type === "prenatal";
    if (p.maternity === "postpartum") return w.type === "postnatal";
    return w.type !== "prenatal" && w.type !== "postnatal" && rank[w.level] <= rank[p.level] &&
      w.equipment.every((e) => e === "mat" || e === "chair" || p.equipment.includes(e));
  });
}

export function weeklyPlan(p: Profile, all: Workout[]): { day: number; workout: Workout }[] {
  const pool = suitable(p, all);
  if (!pool.length) return [];
  const used = new Set<string>();
  // Prefer workouts at her own level over easier ones.
  const byLevel = [...pool].sort((a, b) => rank[b.level] - rank[a.level]);
  return (GYM_DAYS[p.days] ?? GYM_DAYS[3]).map((day, i) => {
    const type = ROTATION[p.goal][i];
    const pick = byLevel.find((w) => w.type === type && !used.has(w._id)) ?? byLevel.find((w) => !used.has(w._id)) ?? byLevel[i % byLevel.length];
    used.add(pick._id);
    return { day, workout: pick };
  });
}

/** Daily calorie estimate (Mifflin–St Jeor). Null when an estimate would not be appropriate. */
export function calories(p: Profile): number | null {
  if (p.age < 18 || p.maternity !== "none") return null;
  const base = 10 * p.weight + 6.25 * p.height - 5 * p.age - 161;
  const activity = p.days <= 3 ? 1.375 : p.days <= 5 ? 1.55 : 1.65;
  const underweight = p.weight / (p.height / 100) ** 2 < 18.5;
  const factor = p.goal === "lose" && !underweight ? 0.85 : p.goal === "gain" ? 1.1 : 1;
  return Math.max(1400, Math.round((base * activity * factor) / 50) * 50);
}
