import { estimateMinutes } from "./duration.ts";
import { CLIPS, FOOD } from "./media.ts";
import { calories, type Profile } from "./plan.ts";
import { ALLERGENS, DIETS, EQUIPMENT, LEVELS, MEALS, TYPES, type Exercise, type Meal, type MealDay, type Recipe, type Workout, type WorkoutItem, type WorkoutType } from "./types.ts";

export const DAYS = 3;
export const MIN_KCAL = 1200;
export type RawWorkout = { title: string; summary: string; type: string; items: WorkoutItem[] };
export type RawRecipe = {
  title: string; kcal: number; protein: number; carbs: number; fat: number; minutes: number;
  diet: string; allergens: string[]; ingredients: string[]; steps: string[]; photo?: string;
};
export type RawMeals = { title: string; summary: string; days: Record<Meal, RawRecipe>[] };
export type Meals = { title: string; summary: string; days: MealDay[]; recipes: Record<string, Recipe>; /** Set when the plan is a copy of a library plan. */ portion?: number };

/** The only workout type for women who are pregnant or gave birth recently. */
export const stageType = (p: Profile): WorkoutType | null =>
  p.maternity === "pregnant" ? "prenatal" : p.maternity === "postpartum" ? "postnatal" : null;
export const typesFor = (p: Profile): WorkoutType[] => {
  const stage = stageType(p);
  return stage ? [stage] : TYPES.filter((t) => t !== "prenatal" && t !== "postnatal");
};

/** Exercises she can do that also have a real video. */
export function exercisePool(p: Profile, exercises: Exercise[], workouts: Workout[]) {
  const stage = stageType(p);
  const allowed = stage && new Set(workouts.filter((w) => w.type === stage).flatMap((w) => w.items.map((i) => i.exercise)));
  return exercises.filter((e) => CLIPS.has(e._id) && (!allowed || allowed.has(e._id)) && LEVELS.indexOf(e.level) <= LEVELS.indexOf(p.level) &&
    e.equipment.every((x) => x === "mat" || x === "chair" || p.equipment.includes(x)));
}

const clamp = (n: number, lo: number, hi: number) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : lo);
const both = (s: string) => ({ en: s, ka: s, es: s });

/** Makes a valid workout from the model's answer, or null when too little of it is usable. */
export function buildWorkout(raw: RawWorkout, p: Profile, pool: Exercise[], id: string): Workout | null {
  const map = new Map(pool.map((e) => [e._id, e])), items = new Map<string, WorkoutItem>();
  for (const i of raw.items) {
    if (!map.has(i.exercise) || !(i.reps > 0 || i.secs > 0)) continue;
    const seen = items.get(i.exercise), sets = clamp(i.sets, 1, 5);
    if (seen) seen.sets = Math.min(5, seen.sets + sets);
    else if (items.size < 10) items.set(i.exercise, {
      exercise: i.exercise, sets, rest: clamp(i.rest, 0, 120),
      ...(i.reps > 0 ? { reps: clamp(i.reps, 4, 30), secs: 0 } : { reps: 0, secs: clamp(i.secs, 15, 120) }),
    });
  }
  const list = [...items.values()], used = list.map((i) => map.get(i.exercise)!);
  const title = raw.title.trim().slice(0, 100), summary = raw.summary.trim().slice(0, 600);
  if (list.length < 3 || !title) return null;
  const types = typesFor(p);
  return {
    _id: id, title: both(title), summary: both(summary), premium: true, items: list, minutes: estimateMinutes(list),
    type: types.find((t) => t === raw.type) ?? (stageType(p) || "home"),
    level: LEVELS[Math.max(...used.map((e) => LEVELS.indexOf(e.level)))],
    equipment: EQUIPMENT.filter((x) => used.some((e) => e.equipment.includes(x))),
    muscles: [...new Set(used.flatMap((e) => e.muscles))],
  };
}

// Words match from their first letter, because Georgian and Spanish add endings. \b does not know Georgian letters.
const words = (s: string) => new RegExp(`(?<!\\p{L})(?:${s})`, "iu");
const phrases = (s: string) => new RegExp(`(?<!\\p{L})(?:${s})\\p{L}*`, "giu");
const NEGATED = /(?<!\p{L})(?:(?:without|no|free of)\s+\p{L}+|\p{L}+[\s-]free(?!\p{L}|[\s-]range)|\p{L}+\s+გარეშე|sin\s+\p{L}+)/giu;
const GLUTEN_FREE = /gluten[\s-]free|sin gluten|უგლუტენ|გლუტენის გარეშე/iu;
const VEGAN = "\\p{L}+\\s+(?:vegan[oa]s?|vegetarian[oa]s?|vegetal)(?!\\p{L})|(?:vegan|vegetarian|veggie|plant[\\s-]based|plant)[\\s-]+\\p{L}+|(?:ვეგანურ|მცენარეულ)\\p{L}*\\s+\\p{L}+";

/** `safe` phrases contain a listed word but mean something else, so they are removed first. */
const FOOD_WORDS: Record<string, { hit: RegExp; safe?: RegExp }> = {
  dairy: {
    hit: words("milk|buttermilk|cheese|butter|yogh?urt|cream(?!y)|matsoni|kefir|whey|ghee|casein|curd|feta|mozzarella|parmesan|ricotta|mascarpone|halloumi|cheddar|gouda|paneer|sulguni|skyr|labneh|quark|custard|khachapuri|" +
      "leche|ques[oa]|mantequilla|yogur|nata(?!\\p{L})|crema(?!\\p{L})|requesón|cuajada|suero de leche|kéfir|" +
      "რძ|ყველ(?!ა)|კარაქ|მაწონ|მაწვნ|ხაჭო|არაჟან|იოგურტ|ნაღებ|კეფირ|სულგუნ|ნადუღ|ფეტა|მოცარელ|პარმეზან|რიკოტ|შრატ|ერბო|ხაჭაპურ|პანირ(?!ებ)"),
    safe: phrases("(?:coconut|soya?|almond|oat|rice|cashew|hazelnut|walnut|hemp|pea|nut)[\\s-]+(?:milk|cream|yogh?urt|cheese|kefir)|(?:\\p{L}*nut|almond|cashew|pistachio|cocoa|shea|seed|sunflower|sesame|apple)[\\s-]+butter|butternut|butter[\\s-]?(?:bean|head)|cream of tartar|bean curd|" +
      "(?:leche|crema|nata|yogur|queso|mantequilla|kéfir)\\p{L}*\\s+de\\s+(?:coco|soja|soya|almendra|avena|arroz|anacardo|avellana|nuez|nueces|cacahuete|cacahuate|maní|cacao|sésamo|tofu|guisante)|" +
      `(?:ქოქოს|სოი|ნუშ|შვრი|ბრინჯ|თხილ|მიწისთხილ|არაქის|კეშიუ|კაკაო|ნიგვზ|სეზამ)\\p{L}*\\s+(?:რძ|კარაქ|ნაღებ|იოგურტ|ყველ|მაწონ)|${VEGAN}`),
  },
  eggs: {
    hit: words("eggs?(?!\\p{L})|huev|merengue|alioli|tortilla (?:francesa|española|de patata)|mayo|meringue|omelet|aioli|კვერცხ|მაიონეზ|ომლეტ|ბეზე"),
    safe: phrases(`(?:flax|chia)(?:seed)?[\\s-]+egg|${VEGAN}`),
  },
  gluten: {
    hit: words("wheat|flour|bread|pasta|spaghetti|macaroni|lasagn|noodle|bulgur|couscous|barley|rye(?!\\p{L})|oat|semolina|spelt|seitan|cracker|lavash|tortilla|pita(?!\\p{L})|baguette|buns?(?!\\p{L})|toast(?!ed)|panko|malt|beer|granola|muesli|filo|phyllo|pastry|croissant|biscuit|cakes?(?!\\p{L})|dough|soya? sauce|" +
      "trigo|harina|pan(?![\\p{L}-])|panes(?!\\p{L})|panecillo|macarr|espagueti|fideo|lasaña|avena|cebada|centeno|sémola|cuscús|espelta|seitán|galleta|tostada|cerveza|bizcocho|pastel|hojaldre|empanad|masa (?:de (?:pizza|pan|hojaldre)|quebrada|filo|brisa)|salsa de soja|salsa de soya|" +
      "ხორბ|ფქვილ|პურ|შოთ|მაკარონ|სპაგეტ|პასტა|ბულგურ|კუსკუს|ქერ(?:ი|ის|ით)(?!\\p{L})|ჭვავ|შვრი|მანან|ლავაშ|ტორტილ|პიტა|სეიტან|ორცხობილ|ნამცხვ|ბისკვიტ|კრეკერ|ტოსტ|ვერმიშელ|ლაფშ|ნუდლ|ხინკალ|ცომ|საპანირ|გრანოლ|მიუსლ|სოი\\p{L}*\\s+სოუს"),
    safe: phrases("trigo sarraceno|(?:harina|pasta|fideos?|galletas?|tortitas?|tortillas?|espaguetis?|macarrones)\\s+de\\s+(?:trigo sarraceno|arroz|maíz|almendra|coco|garbanzo|patata|tapioca|lenteja|tomate|sésamo|dátil|cacahuete|cacao)|" +
      "(?:buckwheat|rice|corn|almond|coconut|chickpea|potato|tapioca|lentil)[\\s-]+(?:flour|bread|noodle|pasta|spaghetti|tortilla|cracker|cake)|" +
      "(?:წიწიბურ|ბრინჯ|სიმინდ|ნუშ|ქოქოს|მუხუდო|კარტოფილ|ოსპ)\\p{L}*\\s+(?:ფქვილ|პურ|ნუდლ|ლაფშ|ვერმიშელ|მაკარონ|პასტა|ტორტილ|კრეკერ)|(?:ტომატ|პომიდვრ|პომიდორ|სეზამ|ნიორ|ნივრ|ნუშ|თხილ|არაქის)\\p{L}*\\s+პასტა"),
  },
  nuts: {
    hit: words("nuts?(?!\\p{L})|walnut|almond|cashew|hazelnut|pistachio|pecan|macadamia|peanut|praline|marzipan|nutella|nuez|nueces|almendra|anacardo|avellana|pistacho|pacana|cacahuete|cacahuate|maní(?!\\p{L})|piñon|piñón|frutos secos|mazapán|turrón|ნიგოზ|ნიგვზ|თხილ|მიწისთხილ|ნუშ|კეშიუ|ფისტ|არაქის|პეკან|მაკადამ|კაკ(?:ალ|ლ)|ნუტელ|ჩურჩხელ|ბაჟე|მარციპან"),
    safe: phrases("nuez moscada|(?:მუსკატ|ქოქოს)\\p{L}*\\s+კაკ"),
  },
  fish: {
    hit: words("\\p{L}*fish|salmon|tuna|trout|cod(?!\\p{L})|anchov|sardine|herring|mackerel|shrimp|prawn|seafood|squid|calamari|octopus|crab(?!\\p{L}*apple)|lobster|mussel|oyster|clam|caviar|roe(?!\\p{L})|sea ?bass|hake|carp(?!\\p{L})|sturgeon|halibut|tilapia|pollock|surimi|dashi|worcester|" +
      "pescado|salmón|atún|trucha|bacalao|anchoa|boquer|arenque|caballa|merluza|lubina|dorada (?:fresca|entera|limpia)|(?:filetes?|lomos?) de dorada|bonito(?!\\p{L})|gamba|camar[oó]n|langostino|langosta|marisco|calamar|pulpo|sepia(?!\\p{L})|cangrejo|mejill|almeja|ostra|" +
      "თევზ|ვირთევზ|ორაგულ|თინუს|კალმახ|ხამს|სარდინ|ქაშაყ|სკუმბრ|კრევეტ|ზღვის პროდუქტ|ხიზილალ|კალმარ|კიბო|მიდიებ|ზუთხ|ლოქო|კობრ|ხეკ|სიბას|დორადო|ანჩოუს"),
    safe: phrases(`oyster mushroom|setas? (?:de )?ostra|კალმახა\\p{L}*\\s+სოკო|${VEGAN}`),
  },
  soy: { hit: words("soy|soja|tofu|edamame|tempeh|miso(?!\\p{L})|tamari|teriyaki|სოი|ტოფუ|ედამამ|ტემპე|მისო|ტერიაკ") },
  sesame: { hit: words("sesame|sésamo|ajonjolí|tahin|halva|hummus|houmous|სეზამ|სესამ|ქუნჯუთ|თახინ|ტახინ|ჰუმუს|ხუმუს|ჰალვ|ხალვ") },
  meat: {
    hit: words("meat(?!less)|chicken|beef|pork|lamb|mutton|turkey|veal|duck|goose(?!b)|ham(?!\\p{L})|bacon|sausage|salami|prosciutto|chorizo|pepperoni|steak|mince(?!d)|liver|rabbit|lard(?!\\p{L})|gelatin|bone broth|" +
      "carne|pollo(?!ck)|pechuga|contramuslo|ternera|vacuno|res(?!\\p{L})|buey|cerdo|cordero|pavo(?!\\p{L})|pato(?!\\p{L})|jamón|tocino|panceta|salchich|embutido|mortadela|morcilla|bistec|filete ruso|solomillo|chuleta|albóndiga|hígado|conejo|caldo de hueso|" +
      "ხორც|ქათ(?:ამ|მ)|საქონლ|ხბო|ღორ|ცხვრ|ბატკ|ინდაურ|იხვ|ლორ|ბეკონ|ძეხვ|სოსის|სალიამ|ღვიძლ|კუპატ|ქაბაბ|ბასტურმ|ბარკ(?:ალ|ლ)|კურდღ|ფარშ(?!ირ)|ჟელატინ"),
    safe: phrases(`(?:chicken|duck|goose) egg|beef(?:steak)? tomato|lamb['’]?s lettuce|cauliflower steak|huevos?\\s+de\\s+(?:pato|gallina|pavo)|carne\\s+de\\s+(?:soja|soya|membrillo)|ქათმის\\s+კვერცხ|ცხვრის\\s+(?:ყველ|რძ|მაწ)|სოი\\p{L}*\\s+ხორც|${VEGAN}`),
  },
  honey: { hit: words("honey(?!dew)|miel(?!\\p{L})|თაფლ") },
};

/** True when one ingredient line plainly contains a food from the group. A safety net; the model declares allergens itself. */
export function contains(group: string, line: string) {
  if (group === "gluten" && GLUTEN_FREE.test(line)) return false;
  const { hit, safe } = FOOD_WORDS[group];
  const rest = line.replace(NEGATED, " ");
  return hit.test(safe ? rest.replace(safe, " ") : rest);
}

const RANGES = { kcal: [20, 2000], protein: [0, 200], carbs: [0, 400], fat: [0, 200], minutes: [0, 240] } as const;
const lines = (a: string[]) => a.map((s) => s.trim().slice(0, 400)).filter(Boolean).slice(0, 25);

/** The daily range a plan must stay in. Without a target only the lower limit applies. */
export function kcalRange(p: Profile): [number, number] {
  const target = calories(p);
  return target ? [Math.max(MIN_KCAL, Math.ceil(target * 0.8)), Math.floor(target * 1.2)] : [MIN_KCAL, Infinity];
}

/** Checks one dish against her diet and allergies. */
function buildRecipe(r: RawRecipe, p: Profile, _id: string): Recipe | { reason: string } {
  const avoid = [...p.allergies, ...(p.diet === "any" ? [] : ["meat", "fish"]), ...(p.diet === "vegan" ? ["dairy", "eggs", "honey"] : [])];
  const name = r.title.trim().slice(0, 120), ingredients = lines(r.ingredients), steps = lines(r.steps);
  if (!name || !ingredients.length || !steps.length) return { reason: `${_id} needs a title, ingredients and steps` };
  for (const [k, [lo, hi]] of Object.entries(RANGES)) {
    const n = r[k as keyof typeof RANGES];
    if (!(Number.isFinite(n) && n >= lo && n <= hi)) return { reason: `${_id}: ${k} must be from ${lo} to ${hi}` };
  }
  const diet = DIETS.find((d) => d === r.diet), declared = r.allergens.find((a) => p.allergies.includes(a));
  if (!diet || DIETS.indexOf(diet) < DIETS.indexOf(p.diet)) return { reason: `${_id} is not ${p.diet}` };
  if (declared) return { reason: `${_id} contains ${declared}` };
  for (const line of ingredients) {
    const bad = avoid.find((g) => contains(g, line));
    if (bad) return { reason: `${_id}: the ingredient "${line}" looks like ${bad}` };
  }
  const [kcal, protein, carbs, fat, minutes] = [r.kcal, r.protein, r.carbs, r.fat, r.minutes].map(Math.round);
  return {
    _id, title: both(name), kcal, protein, carbs, fat, minutes, diet, allergens: ALLERGENS.filter((a) => r.allergens.includes(a)),
    ingredients: { en: ingredients, ka: ingredients, es: ingredients }, steps: { en: steps, ka: steps, es: steps }, ...(r.photo && FOOD.has(r.photo) && { photo: r.photo }),
  };
}

/** Calories for a replacement dish: what brings the day to her own target, without making one meal oddly small or large. */
export function swapKcal(p: Profile, old: number, restOfDay: number) {
  const target = calories(p);
  return Math.round(target ? Math.min(old * 1.25, Math.max(old * 0.75, target - restOfDay)) : old);
}
export function buildSwap(raw: RawRecipe, p: Profile, id: string, kcal: number, old: Recipe): Recipe | { reason: string } {
  const r = buildRecipe(raw, p, id);
  if ("reason" in r) return r;
  if (Math.abs(r.kcal - kcal) > kcal * 0.15) return { reason: `it has ${r.kcal} kcal, it must be close to ${kcal}` };
  if (Object.values(old.title).some((t) => t.toLowerCase() === r.title.en.toLowerCase())) return { reason: "it is the same dish again" };
  return r;
}

/** Checks the model's meals against her diet, allergies and calories. The reason goes back to the model. */
export function buildMeals(raw: RawMeals, p: Profile): Meals | { reason: string } {
  const title = raw.title.trim().slice(0, 100), summary = raw.summary.trim().slice(0, 600);
  if (!title) return { reason: "the title is empty" };
  if (raw.days.length !== DAYS) return { reason: `there must be exactly ${DAYS} days` };
  const [min, max] = kcalRange(p), recipes: Record<string, Recipe> = {}, days: MealDay[] = [];
  for (const [i, day] of raw.days.entries()) {
    const ids = {} as MealDay;
    let total = 0;
    for (const meal of MEALS) {
      const _id = `d${i + 1}-${meal}`, r = buildRecipe(day[meal], p, _id);
      if ("reason" in r) return r;
      recipes[_id] = r;
      ids[meal] = _id;
      total += r.kcal;
    }
    if (total < min || total > max) return { reason: `day ${i + 1} has ${total} kcal, it must be ${max === Infinity ? `at least ${min}` : `from ${min} to ${max}`}` };
    days.push(ids);
  }
  return { title, summary, days, recipes };
}
