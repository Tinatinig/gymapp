import assert from "node:assert/strict";
import { test } from "node:test";
import { exercises } from "../src/content/exercises.ts";
import { recipes } from "../src/content/meals.ts";
import { workouts } from "../src/content/workouts.ts";
import { CLIPS } from "../src/lib/media.ts";
import { buildMeals, buildSwap, buildWorkout, contains, exercisePool, swapKcal, type RawMeals, type RawRecipe } from "../src/lib/personal.ts";
import { calories, type Profile } from "../src/lib/plan.ts";
import { ALLERGENS } from "../src/lib/types.ts";

const profile: Profile = { goal: "maintain", level: "beginner", days: 3, equipment: [], age: 28, height: 165, weight: 65, cycleLength: 28, periodLength: 5, maternity: "none", diet: "any", allergies: [] };
const poolOf = (o: Partial<Profile> = {}) => exercisePool({ ...profile, ...o }, exercises, workouts);
const ids = (o: Partial<Profile> = {}) => poolOf(o).map((e) => e._id);

test("exercise pool respects videos, level, equipment and maternity", () => {
  assert.ok(poolOf().every((e) => CLIPS.has(e._id) && e.level === "beginner" && e.equipment.every((x) => x === "mat" || x === "chair")));
  assert.ok(ids().includes("Side_Leg_Raises"));
  assert.ok(!ids().includes("Goblet_Squat") && ids({ equipment: ["dumbbells"] }).includes("Goblet_Squat"));
  assert.ok(!ids({ equipment: ["dumbbells"] }).includes("One-Arm_Dumbbell_Row"));
  for (const [maternity, type] of [["pregnant", "prenatal"], ["postpartum", "postnatal"]] as const) {
    const allowed = workouts.filter((w) => w.type === type).flatMap((w) => w.items.map((i) => i.exercise));
    const got = ids({ maternity, level: "advanced", equipment: ["dumbbells", "bench"] });
    assert.ok(got.length >= 3 && got.every((id) => allowed.includes(id)));
    assert.ok(!got.includes("Crunches"));
  }
});

const item = (exercise: string, o = {}) => ({ exercise, sets: 3, reps: 10, secs: 0, rest: 30, ...o });
const raw = (items: ReturnType<typeof item>[], type = "pilates") => ({ title: " Core ", summary: "s", type, items });
test("workout is limited to valid exercises and sane numbers", () => {
  const w = buildWorkout(raw([item("Goblet_Squat"), item("Nope"), item("Plank", { sets: 99, reps: 0, secs: 900, rest: 999 }), item("Crunches", { sets: -1, reps: 1000, secs: 40, rest: -5 }),
    item("Bodyweight_Squat", { reps: 1 }), item("Crunches", { sets: 2 }), item("Superman", { reps: 0 })]), profile, poolOf(), "id1")!;
  assert.deepEqual(w.items, [
    { exercise: "Plank", sets: 5, rest: 120, reps: 0, secs: 120 }, { exercise: "Crunches", sets: 3, rest: 0, reps: 30, secs: 0 }, { exercise: "Bodyweight_Squat", sets: 3, rest: 30, reps: 4, secs: 0 }]);
  assert.deepEqual([w._id, w.type, w.level, w.premium, w.title, w.equipment], ["id1", "pilates", "beginner", true, { en: "Core", ka: "Core", es: "Core" }, ["mat"]]);
  assert.ok(w.minutes > 0 && w.muscles.includes("core"));
  assert.equal(buildWorkout(raw(ids().slice(0, 14).map((id) => item(id))), profile, poolOf(), "x")!.items.length, 10);
});
test("too few exercises give no workout", () => {
  assert.equal(buildWorkout(raw([item("Plank"), item("Plank"), item("Crunches"), item("Goblet_Squat")]), profile, poolOf(), "x"), null);
});
test("workout type always fits the stage", () => {
  const three = (o: Partial<Profile>, type: string) => buildWorkout(raw(ids(o).slice(0, 3).map((id) => item(id)), type), { ...profile, ...o }, poolOf(o), "x")!.type;
  assert.equal(three({ maternity: "pregnant" }, "cardio"), "prenatal");
  assert.equal(three({ maternity: "postpartum" }, "prenatal"), "postnatal");
  assert.equal(three({}, "prenatal"), "home");
});

const food = (kcal: number, o: Partial<RawRecipe> = {}): RawRecipe => ({ title: "Food", kcal, protein: 20, carbs: 50, fat: 10, minutes: 10, diet: "vegan", allergens: [], ingredients: ["100 g rice"], steps: ["Cook."], ...o });
const plan = (snack: Partial<RawRecipe> = {}, k = 1): RawMeals => ({ title: "T", summary: "S", days: [0, 1, 2].map((i) => ({ breakfast: food(450 * k), lunch: food(600 * k), dinner: food(550 * k), snack: food(200 * k, i === 1 ? snack : {}) })) });
const check = (o: Partial<Profile>, snack: Partial<RawRecipe> = {}, k = 1) => { const r = buildMeals(plan(snack, k), { ...profile, ...o }); return "reason" in r ? r.reason : "ok"; };

test("good meals become days and recipes", () => {
  const r = buildMeals(plan(), profile);
  assert.ok(!("reason" in r));
  assert.equal(Object.keys(r.recipes).length, 12);
  assert.deepEqual(r.days[0], { breakfast: "d1-breakfast", lunch: "d1-lunch", dinner: "d1-dinner", snack: "d1-snack" });
  assert.deepEqual(r.recipes["d3-lunch"].ingredients, { en: ["100 g rice"], ka: ["100 g rice"], es: ["100 g rice"] });
});
test("meals outside the calorie range or with broken numbers are refused", () => {
  assert.match(check({}, {}, 0.7), /day 1 has 1260 kcal/);
  assert.match(check({}, {}, 1.4), /day 1/);
  // No calorie target, but the lower limit always applies.
  for (const o of [{ age: 16 }, { maternity: "pregnant" }, { maternity: "postpartum" }] as Partial<Profile>[]) {
    assert.equal(check(o), "ok");
    assert.match(check(o, {}, 0.6), /at least 1200/);
  }
  assert.match(check({}, { kcal: NaN }), /d2-snack: kcal/);
  assert.match(check({}, { protein: -5 }), /protein/);
  assert.match(check({}, { fat: Infinity }), /fat/);
  assert.match(check({}, { ingredients: [" "] }), /ingredients/);
  assert.ok("reason" in buildMeals({ ...plan(), days: plan().days.slice(1) }, profile));
});
test("allergens and diet are enforced even when the model does not declare them", () => {
  assert.match(check({ allergies: ["nuts"] }, { allergens: ["nuts"] }), /contains nuts/);
  assert.match(check({ allergies: ["nuts"] }, { ingredients: ["15 g walnuts"] }), /nuts/);
  assert.match(check({ allergies: ["dairy"] }, { ingredients: ["200 მლ რძე"] }), /dairy/);
  assert.match(check({ diet: "vegan" }, { diet: "vegetarian" }), /not vegan/);
  assert.match(check({ diet: "vegetarian" }, { ingredients: ["100 გ ქათმის ფილე"] }), /meat/);
  assert.match(check({ diet: "vegan" }, { ingredients: ["1 tsp honey"] }), /honey/);
  assert.equal(check({ diet: "vegan" }, { ingredients: ["200 ml coconut milk", "1 tbsp peanut butter"] }), "ok");
  assert.equal(check({}, { diet: "any", ingredients: ["2 eggs", "100 g chicken", "200 ml milk"] }), "ok");
});

const yes: Record<string, string[]> = {
  dairy: ["200 ml de leche", "leche sin lactosa", "queso feta", "mantequilla de cacahuete y leche", "yogur natural", "requesón", "200 ml milk", "lactose-free milk", "goat's cheese", "Butter, free-range eggs", "30 g butter", "peanut butter and milk", "თხის რძე", "50 გ ყველი", "კარაქი", "მაწვნის სოუსი", "ნაღები", "soy milk or cow's milk"],
  eggs: ["2 huevos", "tortilla francesa", "2 eggs", "1 large free-range egg", "egg noodles", "mayonnaise", "2 კვერცხი", "კვერცხის ცილა"],
  gluten: ["2 rebanadas de pan", "harina de trigo", "avena", "salsa de soja", "cuscús", "wheat flour", "2 slices of bread", "oats", "soy sauce", "2 ნაჭერი პური", "ხორბლის ფქვილი", "შვრია", "მაკარონი", "almond flour bread", "სოიოს სოუსი"],
  nuts: ["leche de almendras", "15 g de nueces", "crema de cacahuete", "almond milk", "peanut butter", "pine nuts", "ნიგვზის ფქვილი", "თხილი", "ნუშის რძე", "კაკალი"],
  fish: ["1 lata de atún", "gambas", "salmón", "1 tin tuna", "swordfish", "shrimp", "ორაგული", "თინუსი", "კალმახი"],
  soy: ["bebida de soja", "soy sauce", "tofu", "სოიოს რძე", "ტოფუ"],
  sesame: ["semillas de sésamo", "tahini", "sesame seeds", "სეზამი", "ქუნჯუთი", "ჰუმუსი"],
  meat: ["pechuga de pollo", "pollo sin piel", "jamón", "carne picada", "chicken breast", "chicken without skin", "ham", "minced beef", "ქათამი კანის გარეშე", "უკანო ბარკალი", "საქონლის ხორცი", "ღორის ფარში", "ძეხვი", "ლორი"],
  honey: ["1 cdta. de miel", "honey", "1 ჩ/კ თაფლი"],
};
const no: Record<string, string[]> = {
  dairy: ["leche de coco", "bebida de avena", "mantequilla de cacahuete", "queso vegano", "lechuga", "coconut milk", "coconut cream", "soy milk", "unsweetened almond milk", "peanut butter", "butternut squash", "butter beans", "plant-based milk", "vegan cheese", "dairy-free", "creamy beans", "ქოქოსის რძე", "სოიოს რძე", "არაქისის კარაქი", "ყველაფერი ერთად", "ფეტვი", "eggplant"],
  eggs: ["sin huevo", "1 eggplant", "eggless pasta", "egg-free noodles", "vegan mayonnaise", "ბადრიჯანი", "კვერცხის გარეშე"],
  gluten: ["trigo sarraceno", "harina de maíz", "pan sin gluten", "pasta de tomate", "fideos de arroz", "pan-fried tofu", "buckwheat", "buckwheat flour", "rice flour", "rice noodles", "gluten-free bread", "bunch of parsley", "toasted seeds", "წიწიბურა", "სიმინდის ფქვილი", "უგლუტენო პური", "ტომატის პასტა", "გოგრის პიურე"],
  nuts: ["nuez moscada", "coconut", "nutmeg", "butternut squash", "nutritional yeast", "კაკაო", "მუსკატის კაკალი"],
  fish: ["setas ostra", "cebolla dorada", "oyster mushrooms", "coddled", "კალმახა სოკო"],
  soy: ["alubias", "beans", "ლობიო"],
  sesame: ["semillas de girasol", "sunflower seeds", "მზესუმზირის თესლი"],
  meat: ["huevos de pato", "salchicha vegana", "tomates", "minced garlic", "hamachi greens", "beef tomatoes", "chicken eggs", "vegan sausage", "gooseberries", "meatless", "ქათმის კვერცხი", "ცხვრის ყველი", "ფარშირებული წიწაკა", "ბატატი", "სოიოს ხორცი"],
  honey: ["melón", "honeydew melon", "sugar"],
};
test("food words find real hits and skip lookalikes", () => {
  for (const [g, list] of Object.entries(yes)) for (const s of list) assert.ok(contains(g, s), `${g} must match "${s}"`);
  for (const [g, list] of Object.entries(no)) for (const s of list) assert.ok(!contains(g, s), `${g} must not match "${s}"`);
});
test("food words agree with the labels of our own recipes in every language", () => {
  for (const r of recipes) for (const lang of ["en", "ka", "es"] as const) {
    const has = (g: string) => r.ingredients[lang].some((line) => contains(g, line));
    for (const a of ALLERGENS) assert.equal(has(a), r.allergens.includes(a), `${r._id} ${lang} ${a}`);
    assert.equal(has("meat") || has("fish"), r.diet === "any", `${r._id} ${lang} meat`);
    assert.equal(has("meat") || has("fish") || has("dairy") || has("eggs") || has("honey"), r.diet !== "vegan", `${r._id} ${lang} vegan`);
  }
});
test("a replacement dish brings the day to her calories and keeps her rules", () => {
  const target = calories(profile)!;
  assert.equal(swapKcal(profile, 500, target - 520), 520);
  assert.equal(swapKcal(profile, 500, target), 375);
  assert.equal(swapKcal(profile, 500, 0), 625);
  assert.equal(swapKcal({ ...profile, maternity: "pregnant" }, 500, 0), 500);
  const swap = (o: Partial<RawRecipe>, p: Partial<Profile> = {}) => { const r = buildSwap(food(500, { title: "New", ...o }), { ...profile, ...p }, "id", 500, recipes[0]); return "reason" in r ? r.reason : r.photo ?? "ok"; };
  assert.equal(swap({ photo: "tofu-rice" }), "tofu-rice");
  assert.equal(swap({ photo: "nope" }), "ok");
  assert.match(swap({ kcal: 700 }), /close to 500/);
  assert.match(swap({ title: recipes[0].title.es }), /same dish/);
  assert.match(swap({ ingredients: ["200 ml de leche"] }, { allergies: ["dairy"] }), /dairy/);
});
