import assert from "node:assert/strict";
import { test } from "node:test";
import { exercises } from "../src/content/exercises.ts";
import { mealPlans, recipes } from "../src/content/meals.ts";
import { workouts } from "../src/content/workouts.ts";
import { secondsOf } from "../src/lib/duration.ts";
import { FOOD } from "../src/lib/media.ts";
import { weekAreas, dayKcal, dishesFor, exercisePool, makeMeals, makeWorkout, minutesFor, swapFor, swapKcal, swapOptions, type Meals } from "../src/lib/personal.ts";
import { AREAS, EFFORTS, PLACES, PLAN_DAYS, STYLES, type MealChoices, type WorkoutChoices } from "../src/lib/personal-types.ts";
import { partsOf } from "../src/lib/parts.ts";
import { calories, mostKilos, pace, type Profile } from "../src/lib/plan.ts";
import { parseProfile } from "../src/lib/state.ts";
import { ALLERGENS, DIETS, EQUIPMENT, LEVELS, MEALS, type Recipe } from "../src/lib/types.ts";

const profile: Profile = { goal: "maintain", level: "beginner", days: 3, equipment: [], age: 28, height: 165, weight: 65, cycleLength: 28, periodLength: 5, maternity: "none", diet: "any", allergies: [] };
const GOALS = ["lose", "maintain", "gain", "flexibility"] as const;
const library = { recipes, plans: mealPlans };
/** What the live database has until it is seeded again. */
const before = { recipes: recipes.filter((r) => !r.meals), plans: mealPlans };

/** Repeatable random numbers (mulberry32). */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const one = <V,>(list: readonly V[], random: () => number) => list[Math.floor(random() * list.length)];
const some = (list: string[], share: number, random: () => number) => list.filter(() => random() < share);

test("exercise pool respects level, equipment and maternity", () => {
  const ids = (o: Partial<Profile> = {}) => exercisePool({ ...profile, ...o }, exercises, workouts).map((e) => e._id);
  assert.ok(ids().includes("Side_Leg_Raises"));
  assert.ok(!ids().includes("Goblet_Squat") && ids({ equipment: ["dumbbells"] }).includes("Goblet_Squat"));
  assert.ok(!ids({ equipment: ["dumbbells"] }).includes("One-Arm_Dumbbell_Row"));
  assert.ok(!ids({ maternity: "pregnant", level: "advanced", equipment: EQUIPMENT }).includes("Crunches"));
});

test("every workout keeps her limits, has a sensible order and is as long as she asked", () => {
  const byId = new Map(exercises.map((e) => [e._id, e]));
  for (let seed = 0; seed < 4000; seed++) {
    const r = seeded(seed);
    const p: Profile = { ...profile, goal: one(GOALS, r), level: one(LEVELS, r), maternity: r() < 0.2 ? one(["pregnant", "postpartum"] as const, r) : "none", equipment: some(EQUIPMENT, 0.4, r) };
    const wish: WorkoutChoices = { area: one(AREAS, r), minutes: one([15, 25, 40] as const, r), place: one(PLACES, r), effort: one(EFFORTS, r) };
    const w = makeWorkout(p, wish, exercises, workouts, "id", r), info = `${seed} ${JSON.stringify({ wish, p, items: w?.items, minutes: w?.minutes })}`;
    assert.ok(w, info);
    const used = w.items.map((i) => byId.get(i.exercise)!), stage = p.maternity === "pregnant" ? "prenatal" : p.maternity === "postpartum" ? "postnatal" : null;
    assert.ok(w.items.length >= 4 && w.items.length <= 9 && new Set(w.items.map((i) => i.exercise)).size === w.items.length, info);
    const gear = ["mat", "chair", ...(wish.place === "gym" ? EQUIPMENT : wish.place === "own" ? p.equipment : [])];
    for (const e of used) {
      assert.ok(e.equipment.every((x) => gear.includes(x)), info);
      assert.ok(LEVELS.indexOf(e.level) <= LEVELS.indexOf(stage || wish.effort === "gentle" ? "beginner" : p.level), info);
      if (stage) assert.ok(workouts.some((x) => x.type === stage && x.items.some((i) => i.exercise === e._id)), info);
      if (stage || wish.effort === "gentle") assert.ok(!/Jump|High_Knees|Butt_Kicks|Mountain/.test(e._id), info);
    }
    for (const i of w.items) assert.ok(!i.reps !== !i.secs && i.sets >= 1 && i.sets <= 5 && i.rest >= 0 && i.rest <= 120 && i.reps <= 30 && i.secs <= 600, info);
    assert.equal(w.type === "prenatal" || w.type === "postnatal" ? w.type : null, stage, info);
    const want = minutesFor(p).includes(wish.minutes) ? wish.minutes : 15;
    assert.ok(Math.abs(secondsOf(w.items) / 60 - want) <= want * 0.15, info);
    assert.ok(stage || /Stretch|Pose|Straddle|Knee|Hip_Flexor/.test(w.items.at(-1)!.exercise), info);
  }
});
test("gym plans use the machines and begin on a cardio machine", () => {
  for (let seed = 0; seed < 50; seed++) for (const area of ["full", "legs", "upper"] as const) {
    const w = makeWorkout(profile, { area, minutes: 25, place: "gym", effort: "normal" }, exercises, workouts, "id", seeded(seed))!;
    assert.ok(w.equipment.includes("machines") && w.type === "machines", JSON.stringify(w.items));
    assert.ok(exercises.find((e) => e._id === w.items[0].exercise)!.equipment.some((x) => x === "treadmill" || x === "stairmaster"));
  }
});
test("the same seed repeats a plan and another seed changes it", () => {
  const workout = (seed: number) => JSON.stringify(makeWorkout(profile, { area: "legs", minutes: 25, place: "none", effort: "normal" }, exercises, workouts, "id", seeded(seed))!.items);
  const meals = (seed: number) => JSON.stringify(makeMeals(profile, { days: 3, style: "any", avoid: [] }, library, seeded(seed))!.recipes);
  for (const make of [workout, meals]) {
    assert.equal(make(1), make(1));
    assert.ok(new Set(Array.from({ length: 20 }, (_, i) => make(i))).size > 15);
  }
});

const original = (r: Recipe) => recipes.find((x) => x.title.en === r.title.en)!;
const titles = (m: Meals, day: number): string[] => MEALS.map((meal) => m.recipes[m.days[day][meal]].title.en);
const total = (m: Meals, day: number): number => MEALS.reduce((n, meal) => n + m.recipes[m.days[day][meal]].kcal, 0);
test("no meal plan or changed dish breaks her diet, allergies or calories", () => {
  let made = 0;
  for (let seed = 0; seed < 4000; seed++) {
    const r = seeded(seed), lib = seed % 4 ? library : before;
    const p: Profile = { ...profile, goal: one(GOALS, r), days: 2 + Math.floor(r() * 5), age: 13 + Math.floor(r() * 60), height: 150 + Math.floor(r() * 35), weight: 42 + Math.floor(r() * 60), maternity: r() < 0.2 ? one(["pregnant", "postpartum"] as const, r) : "none", diet: one(DIETS, r), allergies: some(ALLERGENS, 0.15, r) };
    const wish: MealChoices = { days: one(PLAN_DAYS, r), style: one(STYLES, r), avoid: some(ALLERGENS, 0.1, r) };
    const m = makeMeals(p, wish, lib, r), info = `${seed} ${JSON.stringify({ wish, p })}`;
    if (!m) {
      const d = dishesFor(p, wish, lib);
      assert.ok(!d.breakfast.length || !d.snack.length || d.lunch.length < 2, info);
      continue;
    }
    made++;
    assert.equal(m.days.length, wish.days);
    for (let i = 0; i < 6; i++) {
      const day = Math.floor(r() * wish.days), meal = one(MEALS, r), old = m.recipes[m.days[day][meal]], dish = swapFor(p, wish, lib, m, day, meal, `s${i}`, r);
      if (!dish) continue;
      assert.notEqual(dish.title.en, old.title.en, info);
      m.recipes[dish._id] = dish;
      m.days[day] = { ...m.days[day], [meal]: dish._id };
    }
    for (const x of Object.values(m.recipes)) {
      const o = original(x), scale = x.kcal / o.kcal;
      assert.ok(![...p.allergies, ...wish.avoid].some((a) => o.allergens.includes(a)), info);
      assert.ok(DIETS.indexOf(o.diet) >= DIETS.indexOf(p.diet), info);
      assert.ok(wish.style !== "quick" || o.minutes <= 15, info);
      assert.ok(scale > 0.74 && scale < 1.76 && Math.abs(x.protein - o.protein * scale) < 1, `${info} ${x.title.en} ${scale}`);
      assert.ok(FOOD.has(x.photo!), info);
    }
    for (let day = 0; day < wish.days; day++) {
      assert.equal(new Set(titles(m, day)).size, 4, info);
      const kcal = total(m, day), want = dayKcal(p);
      // Portions stop at 1.75, so a very high need is met as far as sensible portions allow.
      assert.ok((kcal > want * 0.8 || want > 2800) && kcal < want * 1.2, `${info} ${kcal} of ${want}`);
    }
  }
  assert.ok(made > 2400, `${made}`);
});
test("a new plan comes close to her calories, and amounts grow with the numbers", () => {
  const p: Profile = { ...profile, days: 5 }, m = makeMeals(p, { days: 7, style: "any", avoid: [] }, library, seeded(1))!;
  for (let day = 0; day < 7; day++) assert.ok(Math.abs(total(m, day) - calories(p)!) < 60);
  assert.equal(new Set(m.days.flatMap((d) => [d.lunch, d.dinner]).map((id) => m.recipes[id].title.en)).size, 14, "fourteen main meals, all different");
  const oats = { recipes: recipes.map((r) => (r._id === "oats-berries" ? r : { ...r, meals: r.meals?.filter((x) => x !== "breakfast") })).filter((r) => r._id === "oats-berries" || !["matsoni-bowl", "egg-toast", "chia-oats"].includes(r._id)), plans: mealPlans };
  const bigger = Object.values(makeMeals({ ...p, weight: 90, goal: "gain" }, { days: 3, style: "any", avoid: [] }, oats, seeded(1))!.recipes).find((r) => r.title.en === original(recipes[0]).title.en)!;
  assert.ok(bigger.kcal > 500 && parseInt(bigger.ingredients.en[0]) > 65 && parseInt(bigger.ingredients.ka[0]) === parseInt(bigger.ingredients.en[0]));
});
test("no calorie text without a target", () => {
  for (const o of [{ age: 16 }, { maternity: "pregnant" }, { maternity: "postpartum" }] as Partial<Profile>[]) assert.doesNotMatch(makeMeals({ ...profile, ...o }, { days: 3, style: "any", avoid: [] }, library, seeded(1))!.summary.en, /kcal/);
});
test("a changed dish brings the day to her calories, in library plans too, and does not repeat soon", () => {
  const target = calories(profile)!;
  assert.deepEqual([swapKcal(profile, 500, target - 520), swapKcal(profile, 500, target), swapKcal(profile, 500, 0), swapKcal({ ...profile, maternity: "pregnant" }, 500, 0)], [520, 375, 625, 500]);
  const { days, portion } = mealPlans[0], plan = { days: structuredClone(days), portion, recipes: Object.fromEntries(recipes.filter((r) => !r.meals).map((r) => [r._id, r])) };
  const seen = [recipes[0].title.en];
  for (let i = 0; i < 5; i++) {
    const dish = swapFor(profile, { style: "any", avoid: [] }, library, plan, 0, "breakfast", `s${i}`, seeded(i))!;
    assert.ok(!seen.includes(dish.title.en) && dish.kcal * portion > 300 && dish.kcal * portion < 760, `${dish.title.en} ${dish.kcal * portion}`);
    seen.push(dish.title.en);
    plan.recipes = { ...plan.recipes, [dish._id]: dish };
    plan.days[0].breakfast = dish._id;
  }
  assert.equal(swapFor({ ...profile, allergies: ALLERGENS, diet: "vegan" }, { style: "quick", avoid: [] }, before, plan, 0, "breakfast", "x", seeded(1)), null);
});

test("every meal has enough dishes, also with one allergy", () => {
  const count = (p: Partial<Profile>) => { const d = dishesFor({ ...profile, ...p }, { style: "any", avoid: [] }, library); return MEALS.map((m) => d[m].length); };
  for (const m of MEALS) {
    const own = recipes.filter((r) => (r.meals ? r.meals.includes(m) : mealPlans.some((x) => x.days.some((d) => d[m] === r._id))));
    assert.ok(own.length >= 7 && own.filter((r) => r.diet === "vegan").length >= 3, `${m} ${own.length}`);
  }
  for (const diet of DIETS) for (const a of ALLERGENS) assert.ok(count({ diet, allergies: [a] }).every((n) => n >= 2), `${diet} ${a} ${count({ diet, allergies: [a] })}`);
  for (const r of recipes) assert.ok(Math.abs(r.protein * 4 + r.carbs * 4 + r.fat * 9 - r.kcal) < r.kcal * 0.1, `${r._id}: calories do not match the nutrients`);
});

// Words match from their first letter, because Georgian and Spanish add endings. \b does not know Georgian letters.
const FOODS: Record<string, string> = {
  dairy: "milk|cheese|matsoni|sulguni|feta|mozzarella|yogur|სულგუნ|ფეტა|leche(?! de coco)|queso|requesón|(?<!ქოქოსის )რძ|ყველ|მაწონ|ხაჭო",
  eggs: "eggs?(?!\\p{L})|huevo|კვერცხ", gluten: "oats|bread|flour|pasta|noodles|flatbread|harina|fideos|tortilla|ფქვილ|პასტ(?!ერ)|ატრი|ლავაშ|bulgur|soy sauce|crackers|avena|pan(?!\\p{L})|salsa de soja|galletas|შვრი|პურ|ბულგურ|სოიოს სოუს|კრეკერ",
  nuts: "peanut|cacahuete|არაქის|walnut|almond|nuez|nueces|almendra|ნიგოზ|ნუშ", fish: "cod|bacalao|ვირთევზ|tuna|salmon|trout|atún|salmón|trucha|თინუს|ორაგულ|კალმახ",
  soy: "edamame|ედამამ|soy|tofu|soja|სოი|ტოფუ", sesame: "თახინ|hummus|tahini|sesame|sésamo|ჰუმუს|სეზამ",
  meat: "turkey|pavo|ინდაურ|chicken|beef|pollo|ternera|ქათ|ბარკ|საქონლ", honey: "honey|miel|თაფლ",
};
test("allergen and diet labels of our recipes agree with their ingredients in every language", () => {
  for (const r of recipes) for (const lang of ["en", "ka", "es"] as const) {
    const has = (g: string) => r.ingredients[lang].some((line) => new RegExp(`(?<!\\p{L})(?:${FOODS[g]})`, "iu").test(line.replace("coconut milk", "")));
    for (const a of ALLERGENS) assert.equal(has(a), r.allergens.includes(a), `${r._id} ${lang} ${a}`);
    assert.equal(has("meat") || has("fish"), r.diet === "any", `${r._id} ${lang} meat`);
    assert.equal(has("meat") || has("fish") || has("dairy") || has("eggs") || has("honey"), r.diet !== "vegan", `${r._id} ${lang} vegan`);
  }
});

test("a gym plan to lose weight trains big muscles first and ends with cardio before the stretch", () => {
  const byId = new Map(exercises.map((e) => [e._id, e]));
  for (const minutes of [25, 40] as const) for (let seed = 0; seed < 300; seed++) {
    const w = makeWorkout({ ...profile, goal: "lose" }, { area: "full", minutes, place: "gym", effort: "normal" }, exercises, workouts, "id", seeded(seed))!;
    const parts = partsOf(w.items)!, info = JSON.stringify(w.items.map((i) => i.exercise));
    const strength = w.items.filter((_, i) => parts[i] === "strength").map((i) => byId.get(i.exercise)!);
    assert.deepEqual([...new Set(parts)], ["warmup", "strength", "cardio", "cooldown"], info);
    assert.ok(strength.length >= 3 && strength[0].muscles.length > 1, info);
    assert.ok(strength.some((e) => ["legs", "glutes"].includes(e.muscles[0])) && strength.some((e) => ["back", "chest", "shoulders"].includes(e.muscles[0])), info);
  }
});

test("she can choose between many safe dishes, and gets the one she picked", () => {
  const p: Profile = { ...profile, diet: "vegetarian", allergies: ["nuts"] }, wish = { style: "any", avoid: ["soy"] } as const;
  const plan = makeMeals(p, { days: 3, style: "any", avoid: ["soy"] }, library, seeded(3))!;
  for (const meal of MEALS) {
    const now = plan.recipes[plan.days[0][meal]], options = swapOptions(p, { ...wish, avoid: [...wish.avoid] }, library, plan, 0, meal, seeded(4));
    assert.ok(options.length >= 5, `${meal} ${options.length}`);
    assert.ok(options.every((o) => o.diet !== "any" && !o.allergens.some((a) => a === "nuts" || a === "soy") && o.title.en !== now.title.en));
    const pick = options.at(-1)!, got = swapFor(p, { ...wish, avoid: [...wish.avoid] }, library, plan, 0, meal, "new", seeded(9), pick._id)!;
    assert.deepEqual([got._id, got.title, got.kcal], ["new", pick.title, pick.kcal]);
  }
  assert.equal(swapFor(p, { ...wish, avoid: [...wish.avoid] }, library, plan, 0, "lunch", "new", seeded(9), "chicken-rice"), null, "a dish outside her diet is refused");
});

test("a full week has her body area every other time and a workout for every training day", () => {
  assert.deepEqual(weekAreas("legs", 6), ["legs", "full", "legs", "upper", "legs", "core"]);
  assert.deepEqual(weekAreas("full", 2), ["full", "legs"]);
});

test("her kilos and months set the calories, inside safe limits", () => {
  const lose = (kg: number, months: number, o: Partial<Profile> = {}): Profile => ({ ...profile, goal: "lose", days: 4, weight: 80, ...o, change: { kg: -kg, months } });
  // 80 kg, 165 cm, 28 years, 4 days: about 2,370 kcal keep her weight.
  assert.deepEqual(pace(lose(4, 2)), { kg: 4, kcal: 1850, weeks: 9, late: false });
  assert.ok(calories(lose(4, 1))! < calories(lose(4, 2))! && calories(lose(4, 2))! < calories(lose(2, 2))!);
  assert.equal(calories(lose(4, 2)), pace(lose(4, 2))!.kcal);
  const fast = pace(lose(10, 1, { weight: 65, days: 3 }))!;
  assert.equal(fast.kcal, 1400); assert.ok(fast.late && fast.weeks! > 15);
  const heavy = pace(lose(20, 1, { weight: 110, days: 6 }))!;
  assert.ok(heavy.weeks! >= 20 && heavy.late, "never faster than about 1 kg a week");
  const gain = (kg: number, months: number) => pace({ ...profile, goal: "gain", weight: 50, change: { kg, months } })!;
  assert.ok(gain(5, 1).late && gain(5, 1).kcal === gain(9, 1).kcal && !gain(5, 6).late && gain(5, 6).kcal < gain(5, 1).kcal);
  // Never under 18, around birth, below a healthy weight, or with a wish that belongs to the other goal.
  const usual = (p: Profile) => { assert.equal(pace(p), null); assert.equal(calories(p), calories({ ...p, change: undefined })); };
  for (const p of [lose(4, 1, { age: 16 }), lose(4, 1, { maternity: "pregnant" }), lose(4, 1, { weight: 50, height: 165 }), lose(25, 6, { weight: 65 }), { ...lose(4, 1), goal: "gain" as const }]) usual(p);
  assert.equal(mostKilos(lose(1, 1, { weight: 65 })), 14.5);
  // The server keeps the wish, and drops one that makes no sense.
  assert.deepEqual(parseProfile(lose(4, 1))!.change, { kg: -4, months: 1 });
  for (const change of [{ kg: "4", months: 1 }, { kg: -4, months: 0.1 }, { kg: -900, months: 1 }]) assert.equal(parseProfile({ ...profile, change })!.change, undefined);
});
test("meals follow the calories of her weight goal every day", () => {
  for (const [weight, kg, months, goal] of [[80, -4, 1, "lose"], [80, -4, 3, "lose"], [65, -5, 1, "lose"], [52, 5, 2, "gain"], [60, 5, 6, "gain"]] as const) {
    const p: Profile = { ...profile, goal, weight, days: 4, change: { kg, months } }, want = pace(p)!.kcal;
    for (let seed = 0; seed < 30; seed++) {
      const m = makeMeals(p, { days: 7, style: "protein", avoid: [] }, library, seeded(seed))!;
      for (let day = 0; day < 7; day++) assert.ok(Math.abs(total(m, day) - want) <= want * 0.08, `${JSON.stringify(p.change)} ${total(m, day)} of ${want}`);
    }
  }
});
test("losing weight adds cardio at home too, gaining does not", () => {
  for (const place of ["none", "gym"] as const) for (let seed = 0; seed < 100; seed++) {
    const parts = (goal: Profile["goal"]) => { const w = makeWorkout({ ...profile, goal }, { area: "full", minutes: 25, place, effort: "normal" }, exercises, workouts, "id", seeded(seed))!; return partsOf(w.items); };
    assert.ok(parts("lose")?.includes("cardio"), `${place} ${seed}`);
    assert.ok(!parts("gain")?.includes("cardio"), `${place} ${seed}`);
  }
});
