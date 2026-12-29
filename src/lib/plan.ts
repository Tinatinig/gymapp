import { today } from "./dates.ts";
import { motherWeek, stageType, suitsWeek } from "./mama.ts";
import { partsOf } from "./parts.ts";
import type { Level, Program, ProgramGoal, Workout, WorkoutType } from "./types.ts";

export type Goal = "lose" | "maintain" | "gain" | "flexibility";
export type Profile = {
  goal: Goal; level: Level; days: number; equipment: string[];
  age: number; height: number; weight: number;
  cycleLength: number; periodLength: number; maternity: "none" | "pregnant" | "postpartum"; /** Her due date, or the day her baby was born. */ motherDate?: string;
  diet: "any" | "vegetarian" | "vegan"; allergies: string[];
};

export const GYM_DAYS: Record<number, number[]> = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 6], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };

const ROTATION: Record<Goal, WorkoutType[]> = {
  lose: ["cardio", "weights", "pilates", "cardio", "home", "stretching"],
  maintain: ["pilates", "weights", "yoga", "cardio", "home", "stretching"],
  gain: ["weights", "home", "weights", "pilates", "weights", "stretching"],
  flexibility: ["yoga", "pilates", "stretching", "yoga", "home", "stretching"],
};
/** For women who train on gym machines. */
const GYM_ROTATION: typeof ROTATION = {
  lose: ["machines", "machines", "pilates", "machines", "machines", "stretching"],
  maintain: ["pilates", "machines", "yoga", "cardio", "machines", "stretching"],
  gain: ["machines", "weights", "machines", "pilates", "weights", "stretching"],
  flexibility: ROTATION.flexibility,
};
const rank: Record<Level, number> = { beginner: 0, intermediate: 1, advanced: 2 };

/** Workouts she can do: right stage, level and equipment. A mat is always assumed. */
export function suitable(p: Profile, all: Workout[], now = today()) {
  // A gym with machines also has a treadmill and a stairmaster.
  const gear = ["mat", "chair", ...p.equipment, ...(p.equipment.includes("machines") ? ["treadmill", "stairmaster"] : [])];
  const week = motherWeek(p, now);
  return all.filter((w) => {
    if (p.maternity !== "none") return w.type === stageType(p) && suitsWeek(w._id, week) && w.equipment.every((e) => gear.includes(e));
    return w.type !== "prenatal" && w.type !== "postnatal" && rank[w.level] <= rank[p.level] &&
      w.equipment.every((e) => gear.includes(e));
  });
}

export function weeklyPlan(p: Profile, all: Workout[]): { day: number; workout: Workout }[] {
  const pool = suitable(p, all);
  if (!pool.length) return [];
  const used = new Set<string>();
  // Prefer workouts at her own level, then sessions that end with cardio, or without it when she wants to gain weight.
  const fits = (w: Workout) => +(!!partsOf(w.items)?.includes("cardio") === (p.goal !== "gain"));
  const byLevel = [...pool].sort((a, b) => rank[b.level] - rank[a.level] || fits(b) - fits(a));
  const rotation = (p.equipment.includes("machines") ? GYM_ROTATION : ROTATION)[p.goal];
  const free = (type: WorkoutType) => byLevel.find((w) => w.type === type && !used.has(w._id));
  return (GYM_DAYS[p.days] ?? GYM_DAYS[3]).map((day, i) => {
    const pick = free(rotation[i]) ?? free("machines") ?? byLevel.find((w) => !used.has(w._id)) ?? byLevel[i % byLevel.length];
    used.add(pick._id);
    return { day, workout: pick };
  });
}

const underweight = (p: Profile) => p.weight / (p.height / 100) ** 2 < 18.5;
/** Losing weight is never suggested under 18, around pregnancy or below a healthy weight. */
export const mayLose = (p: Profile) => p.age >= 18 && p.maternity === "none" && !underweight(p);
export const programGoal = (p: Profile): ProgramGoal => (p.maternity !== "none" ? "mother" : p.goal === "lose" && !mayLose(p) ? "maintain" : p.goal);

/** Programs for her goal that she can do from start to end, best match first. Those she can open come before locked ones. */
export function programsFor(p: Profile, programs: Program[], workouts: Workout[], unlocked: boolean) {
  const can = new Set(suitable(p, workouts).map((w) => w._id)), goal = programGoal(p);
  const distance = (x: Program) => +(x.premium && !unlocked) * 100 + +(p.equipment.includes("machines") && x.type !== "machines") * 50 + (rank[p.level] - rank[x.level]) * 10 + Math.abs(x.week.length - p.days);
  return programs.filter((x) => x.goal === goal && x.week.every((id) => can.has(id))).sort((a, b) => distance(a) - distance(b));
}

/** Daily calorie estimate (Mifflin–St Jeor). Null when an estimate would not be appropriate. */
export function calories(p: Profile): number | null {
  if (p.age < 18 || p.maternity !== "none") return null;
  const base = 10 * p.weight + 6.25 * p.height - 5 * p.age - 161;
  const activity = p.days <= 3 ? 1.375 : p.days <= 5 ? 1.55 : 1.65;
  const factor = p.goal === "lose" && !underweight(p) ? 0.85 : p.goal === "gain" ? 1.1 : 1;
  return Math.max(1400, Math.round((base * activity * factor) / 50) * 50);
}
