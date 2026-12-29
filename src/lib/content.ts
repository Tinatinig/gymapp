import "server-only";
import { cacheLife } from "next/cache";
import { withSpanish } from "@/content/es";
import { programs as starters } from "@/content/workouts";
import { getViewer } from "./admin";
import { isMother } from "./mama";
import { col } from "./db";
import { FOOD, photoOf } from "./media";

import { MEALS, type CollectionName, type Collections, type Exercise, type Meal, type MealPlan, type Program, type Recipe, type Workout } from "./types";

/** The same for everyone, so pages are made ahead of time with it. A change in the database shows within about an hour. */
async function all<K extends CollectionName>(name: K) {
  "use cache";
  cacheLife("hours");
  return ((await (await col(name)).find({}).sort({ _id: 1 }).toArray()) as unknown as Collections[K][]).map(withSpanish);
}
/** For generateStaticParams: every page of a kind, made ahead of time. */
export const idsOf = async (name: CollectionName) => (await all(name)).map((d) => ({ id: d._id }));
async function byIds<K extends CollectionName>(name: K, ids: string[]) {
  const docs = (await all(name)).filter((d) => ids.includes(d._id));
  return Object.fromEntries(docs.map((d) => [d._id, d])) as Record<string, Collections[K]>;
}
async function one<K extends CollectionName>(name: K, id: string) {
  return (await byIds(name, [id]))[id] ?? null;
}

/** Opens Premium for everyone, without an account. */
export const openToAll = () => process.env.PREMIUM_UNLOCKED === "true";
export const hasPremium = async () => openToAll() || !!(await getViewer())?.premium;
export const hasMama = async () => openToAll() || !!(await getViewer())?.mama;
/** Pregnancy and after-birth content opens with Mama Premium, everything else with either plan. */
export const isLocked = async (x: { premium: boolean; type?: string }) => x.premium && !(await (isMother(x) ? hasMama() : hasPremium()));

/** Paid workouts come without their sets and times: this list reaches every browser. */
export const listWorkouts = async (): Promise<Workout[]> =>
  (await all("workouts")).map((w) => (w.premium && !openToAll() ? { ...w, items: w.items.map(({ exercise }) => ({ exercise, sets: 0, reps: 0, secs: 0, rest: 0 })) } : w));

export async function getWorkout(id: string) {
  const workout = await one("workouts", id);
  if (!workout) return null;
  const exercises = (await isLocked(workout)) ? {} : await byIds("exercises", workout.items.map((i) => i.exercise));
  return { workout, exercises: exercises as Record<string, Exercise> };
}

/** Programs saved before goals existed take theirs from the starter content. */
export const listPrograms = async (): Promise<Program[]> =>
  (await all("programs")).map((p) => ({ ...p, goal: p.goal ?? starters.find((s) => s._id === p._id)?.goal ?? "maintain" }));
export async function getProgram(id: string) {
  const program = await one("programs", id);
  if (!program) return null;
  return { program, workouts: (await isLocked(program)) ? {} : await byIds("workouts", program.week) };
}

const recipeIds = (p: MealPlan) => p.days.flatMap((d) => [d.breakfast, d.lunch, d.dinner, d.snack]);
export type PlanCard = Omit<MealPlan, "days"> & { kcal: number; allergens: string[]; /** Recipe whose photo stands for the plan. */ photo?: string };

/** Cards carry totals and allergens, never the recipes themselves, so locked plans stay locked. */
export async function listMealPlans(): Promise<PlanCard[]> {
  const [plans, recipes] = await Promise.all([all("mealPlans"), all("recipes")]);
  const map = Object.fromEntries(recipes.map((r) => [r._id, r]));
  const shown = new Set<string>();
  return plans.map((plan) => {
    const { days, ...card } = plan;
    const photo = days.flatMap((d) => [d.breakfast, d.lunch, d.dinner]).find((id) => FOOD.has(id) && !shown.has(id)) ?? photoOf({ _id: plan.days[0]?.dinner ?? "" }, "dinner");
    shown.add(photo);
    const used = recipeIds(plan).map((id) => map[id]).filter(Boolean);
    const total = used.reduce((s, r) => s + r.kcal, 0) * plan.portion;
    return { ...card, photo, kcal: Math.round(total / Math.max(1, days.length) / 50) * 50, allergens: [...new Set(used.flatMap((r) => r.allergens))] };
  });
}
/** Every dish with the meals it suits. Recipes found only in locked plans come without ingredients and steps. */
export type Dish = { r: Recipe; meals: Meal[]; locked: boolean };
export const listDishes = () => dishesFor(openToAll());
/** Check for Premium before passing `true` for one user. */
export async function dishesFor(premium: boolean): Promise<Dish[]> {
  const [plans, recipes] = await Promise.all([all("mealPlans"), all("recipes")]);
  return recipes.flatMap((r) => {
    const using = plans.filter((p) => recipeIds(p).includes(r._id));
    if (!using.length && !r.meals?.length) return [];
    const locked = using.length > 0 && !premium && using.every((p) => p.premium), none = { en: [], ka: [], es: [] };
    return [{ r: locked ? { ...r, ingredients: none, steps: none } : r, meals: MEALS.filter((m) => r.meals?.includes(m) || using.some((p) => p.days.some((d) => d[m] === r._id))), locked }];
  });
}
export async function getMealPlan(id: string) {
  const plan = await one("mealPlans", id);
  if (!plan) return null;
  return { plan, recipes: ((await isLocked(plan)) ? {} : await byIds("recipes", recipeIds(plan))) as Record<string, Recipe> };
}
