import { scaled } from "./amounts.ts";
import { estimateMinutes, secondsOf } from "./duration.ts";
import { translator, type T } from "./i18n.ts";
import { CLIPS, photoOf } from "./media.ts";
import { CARDIO, JUMPS, STRETCH, WARM } from "./parts.ts";
import type { MealChoices, WorkoutChoices } from "./personal-types.ts";
import { isMotherMove, stageType } from "./mama.ts";
import { calories, suitable, type Profile } from "./plan.ts";
import { DIETS, EQUIPMENT, LEVELS, MEALS, type Exercise, type L, type Meal, type MealDay, type MealPlan, type Recipe, type Workout, type WorkoutItem } from "./types.ts";

/** Returns a number from 0 up to 1, like Math.random. */
export type Random = () => number;
export type Meals = { title: L; summary: L; days: MealDay[]; recipes: Record<string, Recipe>; /** Set when the plan is a copy of a library plan. */ portion?: number };

const inAll = (text: (t: T) => string): L => ({ en: text(translator("en")), ka: text(translator("ka")), es: text(translator("es")) });
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const shuffled = <V,>(list: V[], random: Random) => list.map((v) => [random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

/** Exercises she can do that also have a clip or a photo. */
export function exercisePool(p: Profile, exercises: Exercise[], workouts: Workout[]) {
  const stage = stageType(p);
  const allowed = stage && new Set(suitable({ ...p, equipment: EQUIPMENT }, workouts).flatMap((w) => w.items.map((i) => i.exercise)));
  return exercises.filter((e) => (CLIPS.has(e._id) || e.images.length > 0) && (allowed ? allowed.has(e._id) : !isMotherMove(e._id)) && LEVELS.indexOf(e.level) <= LEVELS.indexOf(p.level) &&
    e.equipment.every((x) => x === "mat" || x === "chair" || p.equipment.includes(x)));
}

/** These work two areas but only one joint, so they come after the big moves. */
const SMALL = new Set(["Thigh_Abductor", "Thigh_Adductor"]);
const isCardioMachine = (e: Exercise) => e.equipment.includes("treadmill") || e.equipment.includes("stairmaster");
const isLoaded = (e: Exercise) => e.equipment.some((x) => x !== "mat" && x !== "chair");

const REGION: Record<string, string> = { legs: "lower", glutes: "lower", hips: "lower", back: "upper", chest: "upper", shoulders: "upper", arms: "upper", core: "core", fullbody: "whole" };
const FOCUS: Record<Exclude<WorkoutChoices["area"], "full">, string[]> = {
  legs: ["legs", "glutes", "hips"], core: ["core"], upper: ["chest", "shoulders", "arms", "back"], back: ["back", "hips"],
};

/** The workout and meal plan Fitwomen suggests from her answers. She can change every choice. */
export function suggest(p: Profile, onPeriod: boolean): { workout: WorkoutChoices; meals: MealChoices } {
  const around = !!stageType(p), gear = p.equipment.filter((e) => e !== "mat" && e !== "chair");
  return {
    workout: { area: p.goal === "flexibility" ? "back" : "full", minutes: around ? 15 : p.level === "beginner" ? 25 : 40, place: gear.includes("machines") ? "gym" : gear.length ? "own" : "none", effort: around || onPeriod ? "gentle" : "normal" },
    meals: { days: 7, style: p.goal === "lose" || p.goal === "gain" ? "protein" : "any", avoid: [] },
  };
}

/** How long a workout can be. Around birth it stays short, because few exercises are allowed. */
export const minutesFor = (p: Profile): WorkoutChoices["minutes"][] => (stageType(p) ? [15] : [15, 25, 40]);

/** The body area of each session in her week. What she asked for comes every other time, with the rest of the body in between. */
export const weekAreas = (area: WorkoutChoices["area"], days: number): WorkoutChoices["area"][] => {
  const rest = (["full", "legs", "upper", "core", "back"] as const).filter((a) => a !== area);
  return Array.from({ length: days }, (_, i) => (i % 2 ? rest[((i - 1) / 2) % rest.length] : area));
};

type Part = "warm" | "main" | "cardio" | "stretch";
/** Picks exercises and doses from her answers and choices, or null when too few exercises fit. */
export function makeWorkout(profile: Profile, wish: WorkoutChoices, exercises: Exercise[], workouts: Workout[], _id: string, random: Random): Workout | null {
  const stage = stageType(profile), rank = (e: Exercise) => LEVELS.indexOf(e.level);
  const { area, effort, minutes, place }: WorkoutChoices = stage ? { ...wish, area: "full", effort: "gentle", minutes: minutesFor(profile).includes(wish.minutes) ? wish.minutes : 15 } : wish;
  const p = { ...profile, equipment: place === "gym" ? EQUIPMENT : place === "none" ? [] : profile.equipment };
  const pool = shuffled(exercisePool(p, exercises, workouts).filter((e) => effort !== "gentle" || (rank(e) === 0 && !JUMPS.has(e._id))), random);

  const chosen: { e: Exercise; part: Part }[] = [];
  const left = () => pool.filter((e) => !chosen.some((c) => c.e === e));
  /** Lower is closer to the body area. */
  const off = (e: Exercise) => area === "full" ? 0 : FOCUS[area].includes(e.muscles[0]) ? 0 : e.muscles.some((m) => FOCUS[area].includes(m)) ? 1 : e.muscles[0] === "fullbody" ? 2 : 3;
  const take = (part: Part, n: number, fits: (e: Exercise) => boolean, score: (e: Exercise) => number) => {
    for (; n > 0; n--) {
      const best = left().filter(fits).map((e) => [score(e) + random(), e] as const).sort((a, b) => a[0] - b[0])[0];
      if (!best) break;
      chosen.push({ e: best[1], part });
    }
    return n;
  };
  const group = (e: Exercise) => (area === "full" ? REGION[e.muscles[0]] : e.muscles[0]);
  const again = (e: Exercise) => chosen.filter((c) => c.part === "main" && group(c.e) === group(e)).length;
  const isMain = (e: Exercise) => !WARM.has(e._id) && !STRETCH.has(e._id) && !isCardioMachine(e);
  const big = (e: Exercise) => (e.muscles[0] === "core" ? 2 : e.muscles.length > 1 && !SMALL.has(e._id) ? 0 : 1);
  const mainScore = (e: Exercise) => off(e) * 100 + again(e) * 12 + (isLoaded(e) || place === "none" ? 0 : 5) + (place === "gym" && !e.equipment.includes("machines") ? 3 : 0) +
    (effort === "hard" ? (LEVELS.indexOf(p.level) - rank(e)) * 3 : 0) - (p.goal === "lose" && e.muscles[0] === "fullbody" ? 6 : 0) + (place === "gym" ? big(e) * 5 : 0) + random() * 8;

  let mains = { 15: 3, 25: 4, 40: 6 }[minutes], stretches = minutes === 15 ? 1 : 2;
  if (p.goal === "flexibility" && area !== "back") { mains--; stretches++; }
  // Like a trainer: strength first, then a few minutes on the treadmill or stairs. Not when she wants to gain weight.
  const machines = pool.filter(isCardioMachine).length > 1;
  // At home a woman who wants to lose weight gets cardio without a machine.
  const isFinish = (e: Exercise) => (machines ? isCardioMachine(e) : CARDIO.has(e._id) && !isCardioMachine(e));
  const finish = !stage && minutes > 15 && area !== "back" && (machines ? p.goal === "lose" || p.goal === "maintain" : p.goal === "lose" && pool.some(isFinish));
  if (finish && minutes === 40) mains--;
  take("warm", 1, (e) => isCardioMachine(e) || WARM.has(e._id), (e) => (e._id === "Treadmill_Incline_Walk" ? 3 : isCardioMachine(e) ? rank(e) * 10 : 5));
  if (area === "back") {
    const strength = effort === "gentle" ? 0 : 1;
    stretches += mains - strength + take("main", strength, (e) => isMain(e) && off(e) === 0, mainScore);
  } else stretches += take("main", mains, (e) => isMain(e) && !((finish || p.goal === "gain") && CARDIO.has(e._id)), mainScore);
  if (finish) take("cardio", 1, isFinish, (e) => (e._id === "Treadmill_Walk" ? 2 : 0));
  // The last stretches are done on the floor when possible.
  take("stretch", stretches, (e) => STRETCH.has(e._id) || (!!stage && WARM.has(e._id)), (e) => off(e) * 2 + (e.equipment.includes("mat") ? 0 : 1) + random() * 3);
  if (chosen.length < 4) return null;

  const order = { warm: 0, main: 1, cardio: 2, stretch: 3 };
  chosen.sort((a, b) => order[a.part] - order[b.part] || (a.part === "main" ? big(a.e) - big(b.e) : a.part === "stretch" ? a.e.equipment.length - b.e.equipment.length : 0));

  const strength = { gentle: 0.8, normal: 1, hard: 1.2 }[effort];
  const dose = ({ e, part }: (typeof chosen)[number]) => {
    // The library shows how each exercise is usually done, for example 24 reps when both sides are counted.
    const usual = workouts.flatMap((w) => w.items.filter((i) => i.exercise === e._id)).sort((a, b) => a.reps - b.reps || a.secs - b.secs);
    const reps = usual.filter((i) => i.reps), typical = (reps.length ? reps : usual)[Math.floor((reps.length || usual.length) / 2)];
    const item = (o: Partial<WorkoutItem>): WorkoutItem => ({ exercise: e._id, sets: 1, reps: 0, secs: 0, rest: 10, ...o });
    if (part === "warm" && isCardioMachine(e)) return { max: 1, first: 9, item: item({ secs: minutes * 12, rest: 30 }) };
    if (part === "cardio" && !isCardioMachine(e)) return { max: 5, first: 0.5, item: item({ sets: 3, secs: effort === "hard" ? 40 : 30, rest: 30 }) };
    if (part === "cardio") return { max: 5, first: 0.5, item: item({ sets: 2, secs: rank(e) ? 60 : 90, rest: 60 }) };
    if (part !== "main") return { max: minutes === 40 ? 4 : 3, first: part === "warm" ? 1.4 : 1.5, item: item({ secs: clamp(typical?.secs || 45, 30, 75) }) };
    const rest = clamp((isLoaded(e) ? 60 : 30) + { gentle: 15, normal: 0, hard: -10 }[effort] + (p.goal === "gain" ? 15 : p.goal === "lose" ? -10 : 0), 15, 90);
    const timed = typical ? !typical.reps : e.muscles[0] === "fullbody" || JUMPS.has(e._id);
    const goal = p.goal === "gain" ? 0.85 : p.goal === "lose" ? 1.15 : 1;
    return { max: effort === "hard" || minutes === 40 ? 5 : 4, first: 0, item: item({ sets: 2, rest, ...(timed ? { secs: clamp(Math.round(((typical?.secs ?? 30) * strength) / 5) * 5, 15, 60) } : { reps: clamp(Math.round(((typical?.reps ?? 12) * strength * goal) / 2) * 2, 6, 30) }) }) };
  };
  const doses = chosen.map(dose), length = minutes * 60, total = () => secondsOf(doses.map((d) => d.item));
  while (total() > length * 1.1 && doses.length > 4 && doses.filter((d) => !d.first).length > 1) doses.splice(doses.findLastIndex((d) => !d.first), 1);
  // Sets are added one by one, first to the main exercises, while that brings the length closer to the wish.
  for (;;) {
    const gap = length - total();
    const next = doses.filter((d) => d.item.sets < d.max && (d.item.secs || d.item.reps * 4) + d.item.rest < gap * 2).sort((a, b) => a.item.sets + a.first - b.item.sets - b.first)[0];
    if (!next) break;
    next.item.sets++;
  }

  const items = doses.map((d) => d.item), used = items.map((i) => pool.find((e) => e._id === i.exercise)!), real = estimateMinutes(items);
  const has = (...gear: string[]) => used.some((e) => e.equipment.some((x) => gear.includes(x)));
  const main = chosen.filter((c) => c.part === "main" && used.includes(c.e)).map((c) => c.e.muscles[0]);
  return {
    _id, items, premium: true, minutes: real,
    title: inAll((t) => `${t(stage ? "pGentleTitle" : `pa_${area}`)}, ${real} ${t("min")}`),
    summary: inAll((t) => stage ? t("pStageText") : `${t(`pi_${effort}_text`)} ${t(`pl_${place}_text`)}`),
    type: stage ?? (area === "back" ? "stretching" : has("machines", "treadmill", "stairmaster") ? "machines" : has("dumbbells", "bench") ? "weights" : "home"),
    level: LEVELS[Math.max(...used.map(rank))], equipment: EQUIPMENT.filter((x) => has(x)),
    muscles: [...new Set(main.length && area !== "back" ? main : used.map((e) => e.muscles[0]))],
  };
}

/** What a day of normal full meals has when a personal calorie target would not be right. */
const FULL_DAY = 2100;
export const QUICK_MINUTES = 15;
export const dayKcal = (p: Profile) => calories(p) ?? FULL_DAY;
const portionFor = (kcal: number, base: number) => clamp(Math.round((kcal / base) * 20) / 20, 0.75, 1.75);

/** The dish with its numbers and ingredient amounts worked out for a bigger or smaller portion. */
function resize(r: Recipe, portion: number, meal: Meal, _id: string): Recipe {
  const n = (v: number) => Math.round(v * portion), lines = (l: string[]) => l.map((x) => scaled(x, portion));
  return { ...r, _id, photo: photoOf(r, meal), kcal: n(r.kcal), protein: n(r.protein), carbs: n(r.carbs), fat: n(r.fat), ingredients: { en: lines(r.ingredients.en), ka: lines(r.ingredients.ka), es: lines(r.ingredients.es) } };
}

type Library = { recipes: Recipe[]; plans: Pick<MealPlan, "days">[] };
/** Dishes for each meal that respect her diet, allergies and choices. Lunch and dinner share their dishes. */
export function dishesFor(p: Profile, { style, avoid }: Pick<MealChoices, "style" | "avoid">, { recipes, plans }: Library): Record<Meal, Recipe[]> {
  const no = [...p.allergies, ...avoid];
  const fit = recipes.filter((r) => DIETS.indexOf(r.diet) >= DIETS.indexOf(p.diet) && !r.allergens.some((a) => no.includes(a)) && (style !== "quick" || r.minutes <= QUICK_MINUTES));
  const suits = (r: Recipe, meals: Meal[]) => meals.some((m) => (r.meals?.length ? r.meals.includes(m) : plans.some((x) => x.days.some((d) => d[m] === r._id))));
  const of = (...meals: Meal[]) => {
    const list = fit.filter((r) => suits(r, meals));
    return style === "protein" ? list.sort((a, b) => b.protein / b.kcal - a.protein / a.kcal).slice(0, Math.max(3, Math.ceil(list.length / 2))) : list;
  };
  const mains = of("lunch", "dinner");
  return { breakfast: of("breakfast"), lunch: mains, dinner: mains, snack: of("snack") };
}

/** A plan with a portion for each day that comes near her calories, or null when too few dishes fit. */
export function makeMeals(p: Profile, wish: MealChoices, library: Library, random: Random): Meals | null {
  const dishes = dishesFor(p, wish, library), recipes: Record<string, Recipe> = {}, used: string[] = [];
  if (!dishes.breakfast.length || !dishes.snack.length || dishes.lunch.length < 2) return null;
  const days = Array.from({ length: wish.days }, (_, i) => {
    const day = {} as Record<Meal, Recipe>;
    for (const meal of MEALS) {
      const times = (r: Recipe) => used.filter((id) => id === r._id).length;
      const alike = (r: Recipe) => +Object.values(day).some((x) => photoOf(x, meal) === photoOf(r, meal));
      // The least used dish comes first, then one that looks different from the rest of the day, then the one she had longest ago.
      day[meal] = shuffled(dishes[meal].filter((r) => !Object.values(day).includes(r)), random).sort((a, b) => times(a) - times(b) || alike(a) - alike(b) || used.lastIndexOf(a._id) - used.lastIndexOf(b._id))[0];
      used.push(day[meal]._id);
    }
    const portion = portionFor(dayKcal(p), MEALS.reduce((n, m) => n + day[m].kcal, 0));
    return Object.fromEntries(MEALS.map((meal) => {
      const id = `d${i + 1}-${meal}`;
      recipes[id] = resize(day[meal], portion, meal, id);
      return [meal, id];
    })) as MealDay;
  });
  const average = Math.round(Object.values(recipes).reduce((n, r) => n + r.kcal, 0) / days.length / 50) * 50;
  return {
    days, recipes, title: inAll((t) => t(`ps_${wish.style}_title`, { n: wish.days })),
    summary: inAll((t) => (calories(p) ? t("pMealsText", { n: average }) : t("pMealsFull"))),
  };
}

/** Calories for a replacement dish: what brings the day to her own target, without making one meal oddly small or large. */
export function swapKcal(p: Profile, old: number, restOfDay: number) {
  const target = calories(p);
  return Math.round(target ? clamp(target - restOfDay, old * 0.75, old * 1.25) : old);
}
/** Plans made earlier have titles in one language only. */
const same = (a: Recipe, b: Recipe) => Object.values(a.title).some((x) => Object.values(b.title).includes(x));

/** Dishes that can take one place in a plan, sized for her day. Those this plan has not had yet come first, then the one it had longest ago. */
export function swapOptions(p: Profile, wish: Pick<MealChoices, "style" | "avoid">, library: Library, plan: Pick<Meals, "days" | "recipes" | "portion">, day: number, meal: Meal, random: Random): Recipe[] {
  const { recipes, portion = 1 } = plan, today = plan.days[day], old = recipes[today[meal]];
  const others = MEALS.filter((m) => m !== meal).map((m) => recipes[today[m]]).filter(Boolean), had = Object.values(recipes);
  const last = (r: Recipe) => had.findLastIndex((x) => same(x, r));
  const dishes = shuffled(dishesFor(p, wish, library)[meal].filter((r) => ![old, ...others].some((x) => same(x, r))), random).sort((a, b) => last(a) - last(b));
  const kcal = swapKcal(p, old.kcal * portion, others.reduce((n, r) => n + r.kcal * portion, 0));
  // The page multiplies a library plan by its own portion again.
  return dishes.map((dish) => resize(dish, portionFor(kcal, dish.kcal) / portion, meal, dish._id));
}
/** The dish she picked, or the best one. Null when it does not fit her diet and allergies. */
export function swapFor(p: Profile, wish: Pick<MealChoices, "style" | "avoid">, library: Library, plan: Pick<Meals, "days" | "recipes" | "portion">, day: number, meal: Meal, _id: string, random: Random, pick?: string): Recipe | null {
  const options = swapOptions(p, wish, library, plan, day, meal, random), dish = pick ? options.find((r) => r._id === pick) : options[0];
  return dish ? { ...dish, _id } : null;
}
