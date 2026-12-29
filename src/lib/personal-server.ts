import "server-only";
import { ObjectId } from "mongodb";
import { headers } from "next/headers";
import { withSpanish } from "@/content/es";
import { getUserId } from "./auth";
import { getMealPlan, hasPremium } from "./content";
import { col, db, personalCol, type PersonalDoc, type StoredPlan } from "./db";
import { makeMeals, makeWorkout, suggest, swapFor, swapOptions, weekAreas } from "./personal";
import { DAILY_LIMIT, FULL_LIMIT, SWAP_LIMIT, type FullPlan, type FullRequest, type PersonalCard, type PersonalError, type PersonalPlan, type PersonalRequest, type SwapOption, type SwapRequest } from "./personal-types";
import { photoOfWorkout } from "./media";
import { GYM_DAYS } from "./plan";
import { field, startTrial, type Mama, type PlanKind, type Premium } from "./premium";
import { MEALS, type CollectionName, type Exercise, type L, type Workout } from "./types";

type Result = { id: string } | { error: PersonalError };
const dayAgo = () => new Date(Date.now() - 86_400_000);
const usedToday = async (userId: string, swaps = false) =>
  (await personalCol()).countDocuments({ userId, createdAt: { $gt: dayAgo() }, kind: swaps ? "swap" : { $in: ["workout", "meals"] }, base: { $exists: false }, part: { $exists: false } });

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

/** Replaces her last full plan, once the new one is saved. */
export async function createFull(userId: string, { profile, choices: { area, minutes, place, style } }: FullRequest): Promise<Result> {
  const [exercises, workouts, dishes] = await Promise.all([all("exercises"), all("workouts"), library()]);
  const _id = crypto.randomUUID(), mealsId = crypto.randomUUID(), { effort } = suggest(profile, false).workout, plans = await personalCol();
  const areas = weekAreas(area, profile.days);
  const week = (GYM_DAYS[profile.days] ?? GYM_DAYS[3]).map((day, i) => { const id = crypto.randomUUID(); return { day, id, workout: makeWorkout(profile, { area: areas[i], minutes, place, effort }, exercises, workouts, id, Math.random) }; });
  const meals = makeMeals(profile, { days: 7, style, avoid: [] }, dishes, Math.random);
  if (!meals) return { error: "few" };
  const doc = { userId, status: "done" as const, createdAt: new Date() }, parts: PersonalDoc[] = [{ ...doc, _id: mealsId, kind: "meals", part: _id, plan: { kind: "meals", ...meals } }];
  for (const { id, workout } of week) {
    if (!workout) return { error: "few" };
    parts.push({ ...doc, _id: id, kind: "workout", part: _id, plan: { kind: "workout", workout } });
  }
  // Counted after inserting, so parallel requests cannot pass the limit together.
  await plans.insertOne({ ...doc, _id, kind: "full", status: "deleted" });
  if ((await plans.countDocuments({ userId, kind: "full", createdAt: { $gt: dayAgo() } })) > FULL_LIMIT) { await plans.deleteOne({ _id }); return { error: "limit" }; }
  await plans.insertMany(parts);
  await plans.updateOne({ _id }, { $set: { status: "done", full: { days: week.map(({ day, id }) => ({ day, id })), meals: mealsId } } });
  await plans.updateMany({ userId, kind: "full", _id: { $ne: _id } }, { $set: { status: "deleted" }, $unset: { full: "" } });
  await plans.deleteMany({ userId, part: { $exists: true, $ne: _id } });
  return { id: _id };
}

/** Her full plan. Until Premium is `open` only titles and numbers leave the server. */
export async function getFull(userId: string, open: boolean): Promise<FullPlan | null> {
  const plans = await personalCol(), doc = await plans.findOne({ userId, kind: "full", status: "done" }, { sort: { createdAt: -1 } });
  if (!doc?.full) return null;
  const parts = await plans.find({ userId, part: doc._id }).toArray(), meals = parts.find((p) => p._id === doc.full!.meals)?.plan;
  if (meals?.kind !== "meals") return null;
  const first = meals.days[0], shown = new Set<string>();
  // A picture of one exercise, a new one for each day.
  const picture = (w: Workout) => { const id = photoOfWorkout({ ...w, items: w.items.filter((i) => !shown.has(i.exercise)) }); if (id) shown.add(id); return id; };
  return {
    days: doc.full.days.flatMap(({ day, id }) => {
      const plan = parts.find((p) => p._id === id)?.plan;
      return plan?.kind === "workout" ? [{ day, ...(open && { id }), title: plan.workout.title, minutes: plan.workout.minutes, moves: plan.workout.items.length, type: plan.workout.type, photo: picture(plan.workout) }] : [];
    }),
    meals: { ...(open && { id: doc.full.meals }), summary: text(meals.summary), days: meals.days.length, first: MEALS.map((meal) => { const { title, photo, kcal, protein, carbs, fat } = meals.recipes[first[meal]]; return { meal, title, photo, kcal, protein, carbs, fat }; }) },
  };
}

const users = async () => (await db()).collection<Premium & Mama & { _id: ObjectId }>("user");
/** Opens a plan for its free week. The filter makes a second try, or two at once, change nothing. */
export async function tryPlan(userId: string, kind: PlanKind) {
  const dates = Object.entries(startTrial()).map(([k, v]) => [field(kind, k as keyof Premium), v]);
  const { modifiedCount } = await (await users()).updateOne({ _id: new ObjectId(userId), [field(kind, "premiumSince")]: null, [field(kind, "trialSince")]: null }, { $set: Object.fromEntries(dates), $unset: { [field(kind, "premiumRequestedAt")]: "" } });
  return modifiedCount > 0;
}

/** Asking again keeps the first date. */
export async function askPlan(userId: string, kind: PlanKind) {
  const asked = field(kind, "premiumRequestedAt");
  await (await users()).updateOne({ _id: new ObjectId(userId), [asked]: null }, { $set: { [asked]: new Date() } });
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
    personalCol().then((c) => c.find({ userId, status: "done", kind: { $in: ["workout", "meals"] }, part: { $exists: false } }).sort({ createdAt: -1 }).limit(30).toArray()), usedToday(userId)]);
  return { items: docs.flatMap(card), left: Math.max(0, DAILY_LIMIT - used) };
}

export async function getPersonal(id: string): Promise<PersonalPlan | null> {
  const userId = await getUserId(await headers());
  if (!userId) return null;
  const doc = await (await personalCol()).findOne({ _id: id, userId, status: "done" });
  // The parts of a full plan open only with Premium.
  if (!doc?.plan || (doc.part && !(await hasPremium()))) return null;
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
