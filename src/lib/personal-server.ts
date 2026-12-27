import "server-only";
import { headers } from "next/headers";
import { withSpanish } from "@/content/es";
import { getUserId } from "./auth";
import { getMealPlan } from "./content";
import { col, personalCol, type PersonalDoc, type StoredPlan } from "./db";
import { makeMeals, makeWorkout, swapFor, swapOptions } from "./personal";
import { DAILY_LIMIT, SWAP_LIMIT, type PersonalCard, type PersonalError, type PersonalPlan, type PersonalRequest, type SwapOption, type SwapRequest } from "./personal-types";
import type { CollectionName, Exercise, L } from "./types";

type Result = { id: string } | { error: PersonalError };
const dayAgo = () => new Date(Date.now() - 86_400_000);
const usedToday = async (userId: string, swaps = false) =>
  (await personalCol()).countDocuments({ userId, createdAt: { $gt: dayAgo() }, kind: swaps ? "swap" : { $ne: "swap" }, base: { $exists: false } });

/** Counted after inserting, so parallel requests cannot pass the limit together. */
async function add(doc: PersonalDoc) {
  const plans = await personalCol(), swap = doc.kind === "swap";
  await plans.insertOne(doc);
  if ((await usedToday(doc.userId, swap)) <= (swap ? SWAP_LIMIT : DAILY_LIMIT)) return true;
  await plans.deleteOne({ _id: doc._id });
  return false;
}
/** In a fixed order, so only the random source decides what is picked. */
const all = async <K extends CollectionName>(name: K) => (await (await col(name)).find().sort({ _id: 1 }).toArray()).map((d) => withSpanish(d));
const library = async () => { const [recipes, plans] = await Promise.all([all("recipes"), all("mealPlans")]); return { recipes, plans }; };

export async function createPersonal(userId: string, { profile, ...made }: PersonalRequest): Promise<Result> {
  const _id = crypto.randomUUID();
  let plan: StoredPlan | null;
  if (made.kind === "workout") {
    const workout = makeWorkout(profile, made.choices, await all("exercises"), await all("workouts"), _id, Math.random);
    plan = workout && { kind: "workout", workout };
  } else {
    const meals = makeMeals(profile, made.choices, await library(), Math.random);
    plan = meals && { kind: "meals", ...meals };
  }
  if (!plan) return { error: "few" };
  return (await add({ _id, userId, kind: made.kind, status: "done", createdAt: new Date(), made, plan })) ? { id: _id } : { error: "limit" };
}

/** Shows what can replace a dish, or replaces it with the one she picked. */
export async function swapDish(userId: string, { source, id, day, meal, profile, dish: pick }: SwapRequest): Promise<Result | { options: SwapOption[] }> {
  const plans = await personalCol();
  const doc = source === "personal" ? await plans.findOne({ _id: id, userId, status: "done" }) : null, found = source === "library" ? await getMealPlan(id) : null;
  const plan = doc?.plan?.kind === "meals" ? doc.plan : found && { kind: "meals" as const, title: found.plan.title, summary: found.plan.summary, days: found.plan.days, recipes: found.recipes, portion: found.plan.portion };
  const old = plan?.recipes[plan.days[day]?.[meal]];
  if (!plan || !old) return { error: "invalid" };

  const wish = doc?.made?.kind === "meals" ? doc.made.choices : { style: "any" as const, avoid: [] }, portion = plan.portion ?? 1;
  if (!pick) {
    const options = swapOptions(profile, wish, await library(), plan, day, meal, Math.random);
    // The page shows a library plan in its own portion.
    return options.length ? { options: options.map(({ _id, title, kcal, protein, carbs, fat, minutes, diet, photo }) => ({ id: _id, title, kcal: Math.round(kcal * portion), protein: Math.round(protein * portion), carbs: Math.round(carbs * portion), fat: Math.round(fat * portion), minutes, diet, photo })) } : { error: "few" };
  }
  const swap = crypto.randomUUID();
  const dish = swapFor(profile, wish, await library(), plan, day, meal, swap, Math.random, pick);
  if (!dish) return { error: "few" };
  if (!(await add({ _id: swap, userId, kind: "swap", status: "deleted", createdAt: new Date() }))) return { error: "limit" };
  if (doc) {
    const slot = `plan.days.${day}.${meal}`;
    const { matchedCount } = await plans.updateOne({ _id: id, userId, status: "done", [slot]: plan.days[day][meal] }, { $set: { [slot]: swap, [`plan.recipes.${swap}`]: dish } });
    return matchedCount ? { id } : { error: "failed" };
  }
  const _id = crypto.randomUUID(), days = plan.days.map((d, i) => (i === day ? { ...d, [meal]: swap } : d));
  await plans.insertOne({ _id, userId, kind: "meals", status: "done", createdAt: new Date(), base: id, plan: { ...plan, days, recipes: { ...plan.recipes, [swap]: dish } } });
  return { id: _id };
}

/** Plans made earlier have texts in one language only. */
const text = (v: L | string): L => (typeof v === "string" ? { en: v, ka: v, es: v } : v);
const card = ({ _id: id, plan }: PersonalDoc): PersonalCard[] =>
  !plan ? [] : plan.kind === "workout" ? [{ id, kind: "workout", title: withSpanish(plan.workout).title, summary: withSpanish(plan.workout).summary, minutes: plan.workout.minutes }]
    : [{ id, kind: "meals", title: text(plan.title), summary: text(plan.summary), days: plan.days.length }];

export async function listPersonal(userId: string): Promise<{ items: PersonalCard[]; left: number }> {
  const [docs, used] = await Promise.all([
    personalCol().then((c) => c.find({ userId, status: "done" }).sort({ createdAt: -1 }).limit(30).toArray()), usedToday(userId)]);
  return { items: docs.flatMap(card), left: Math.max(0, DAILY_LIMIT - used) };
}

export async function getPersonal(id: string): Promise<PersonalPlan | null> {
  const userId = await getUserId(await headers());
  if (!userId) return null;
  const doc = await (await personalCol()).findOne({ _id: id, userId, status: "done" });
  if (!doc?.plan) return null;
  const { plan, made, request = "" } = doc;
  // Plans made before Spanish was added have no `es`.
  if (plan.kind === "meals") return { ...plan, made, request, title: text(plan.title), summary: text(plan.summary), recipes: Object.fromEntries(Object.entries(plan.recipes).map(([k, r]) => [k, withSpanish(r)])) };
  const found = await (await col("exercises")).find({ _id: { $in: plan.workout.items.map((i) => i.exercise) } }).toArray();
  const exercises: Record<string, Exercise> = Object.fromEntries(found.map((e) => [e._id, withSpanish(e)]));
  // The admin page does not know about personal plans, so an exercise can be gone.
  return { kind: "workout", made, request, exercises, workout: { ...withSpanish(plan.workout), items: plan.workout.items.filter((i) => exercises[i.exercise]) } };
}

/** Keeps an empty record, so deleting a plan does not give a new one the same day. */
export async function removePersonal(userId: string, id: string) {
  const { matchedCount } = await (await personalCol()).updateOne({ _id: id, userId, status: "done" }, { $set: { status: "deleted" }, $unset: { request: "", made: "", plan: "" } });
  return matchedCount > 0;
}
export const deleteAllPersonal = async (userId: string) => { await (await personalCol()).deleteMany({ userId }); };
