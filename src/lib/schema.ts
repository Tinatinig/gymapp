import { ALLERGENS, DIETS, EQUIPMENT, GOALS, LEVELS, MUSCLES, PROGRAM_GOALS, TYPES, type CollectionName } from "./types.ts";

type Base = { key: string; label: string; hint?: string };
export type Field = Base & (
  | { kind: "text2" | "lines" | "bool" }
  | { kind: "lines2"; optional?: boolean }
  | { kind: "number"; min: number; max: number; step?: number }
  | { kind: "select" | "multi"; options: readonly string[] }
  | { kind: "refs"; from: CollectionName }
  | { kind: "rows"; fields: Field[]; blank: Record<string, unknown> }
  | { kind: "ref"; from: CollectionName }
);
const title: Field = { key: "title", label: "Title", kind: "text2" }, summary: Field = { key: "summary", label: "Summary", kind: "text2" };
const level: Field = { key: "level", label: "Level", kind: "select", options: LEVELS }, type: Field = { key: "type", label: "Type", kind: "select", options: TYPES };
const premium: Field = { key: "premium", label: "Premium (locked)", kind: "bool" }, diet: Field = { key: "diet", label: "Diet", kind: "select", options: DIETS };
const num = (key: string, label: string, min: number, max: number, step?: number): Field => ({ key, label, kind: "number", min, max, step });

export const SCHEMA: Record<CollectionName, { label: string; fields: Field[] }> = {
  exercises: { label: "Exercises", fields: [{ key: "name", label: "Name", kind: "text2" },
    { key: "setup", label: "Set up the machine (optional)", kind: "lines2", optional: true, hint: "Only for gym machines. One step per line, same number in all languages" }, { key: "steps", label: "Instructions", kind: "lines2", hint: "One step per line, same number in all languages" }, level,
    { key: "muscles", label: "Muscles", kind: "multi", options: MUSCLES }, { key: "equipment", label: "Equipment", kind: "multi", options: EQUIPMENT },
    { key: "images", label: "Images", kind: "lines", hint: "Up to two, one per line: https://… (upload on the admin Photos page, then copy its address) or /exercises/file.jpg. Two images alternate to show the movement." }] },
  workouts: { label: "Workouts", fields: [title, summary, type, level, { key: "muscles", label: "Focus", kind: "multi", options: MUSCLES }, premium,
    { key: "items", label: "Exercises", kind: "rows", hint: "Fill in either reps or seconds and leave the other at 0", blank: { exercise: "", sets: 3, reps: 10, secs: 0, rest: 30 },
      fields: [{ key: "exercise", label: "Exercise", kind: "ref", from: "exercises" }, num("sets", "Sets", 1, 20), num("reps", "Reps", 0, 200), num("secs", "Seconds", 0, 1800), num("rest", "Rest (sec)", 0, 600)] }] },
  programs: { label: "Programs", fields: [title, summary, { key: "goal", label: "Goal", kind: "select", options: PROGRAM_GOALS }, type, level, num("weeks", "Weeks", 1, 52), premium, { key: "week", label: "Workouts each week, in order", kind: "refs", from: "workouts" }] },
  recipes: { label: "Recipes", fields: [title, num("kcal", "Calories", 0, 3000), num("protein", "Protein (g)", 0, 300), num("carbs", "Carbs (g)", 0, 500), num("fat", "Fat (g)", 0, 300), num("minutes", "Minutes", 0, 600), diet,
    { key: "allergens", label: "Allergens", kind: "multi", options: ALLERGENS }, { key: "ingredients", label: "Ingredients", kind: "lines2", hint: "One per line" }, { key: "steps", label: "Method", kind: "lines2", hint: "One step per line" }] },
  mealPlans: { label: "Meal plans", fields: [title, summary, { key: "goal", label: "Goal", kind: "select", options: GOALS }, diet, num("portion", "Portion size (1 = as in the recipe)", 0.5, 3, 0.05), premium,
    { key: "days", label: "Days", kind: "rows", blank: { breakfast: "", lunch: "", dinner: "", snack: "" }, fields: (["breakfast", "lunch", "dinner", "snack"] as const).map((k): Field => ({ key: k, label: k[0].toUpperCase() + k.slice(1), kind: "ref", from: "recipes" })) }] },
};
export const isCollection = (s: string): s is CollectionName => Object.hasOwn(SCHEMA, s);
/** Which fields point at other items; used to load choices and to protect items in use. */
export const USED_BY: Partial<Record<CollectionName, [CollectionName, string[]]>> = {
  exercises: ["workouts", ["items.exercise"]], workouts: ["programs", ["week"]], recipes: ["mealPlans", ["days.breakfast", "days.lunch", "days.dinner", "days.snack"]],
};

type Rec = Record<string, unknown>;
export type Refs = Partial<Record<CollectionName, Set<string>>>;
const str = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 2000) : "");
const lines = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean).slice(0, 60) : []);

/** Validates a form value and returns only the known fields. */
export function clean(fields: Field[], input: unknown, refs: Refs): { value: Rec; errors: string[] } {
  const src = (input ?? {}) as Rec, value: Rec = {}, errors: string[] = [];
  for (const f of fields) {
    const v = src[f.key], pair = (v ?? {}) as Rec;
    const fail = (m: string) => errors.push(`${f.label}: ${m}`);
    switch (f.kind) {
      case "text2": { const o = { en: str(pair.en), ka: str(pair.ka), es: str(pair.es) }; if (!o.en || !o.ka || !o.es) fail("fill in all languages"); value[f.key] = o; break; }
      case "lines2": { const o = { en: lines(pair.en), ka: lines(pair.ka), es: lines(pair.es) }; if (f.optional && !o.en.length && !o.ka.length && !o.es.length) break; if (!o.en.length || !o.ka.length || !o.es.length) fail("fill in all languages"); value[f.key] = o; break; }
      case "lines": { const o = lines(v); if (o.some((x) => !/^(https:\/\/|\/(?!\/))/.test(x))) fail("addresses must start with https:// or /"); value[f.key] = o; break; }
      case "bool": value[f.key] = v === true; break;
      case "number": { const n = Number(v); if (v === "" || !Number.isFinite(n) || n < f.min || n > f.max) fail(`must be from ${f.min} to ${f.max}`); value[f.key] = n; break; }
      case "select": if (!f.options.includes(str(v))) fail("choose one"); value[f.key] = v; break;
      case "multi": value[f.key] = lines(v).filter((x) => f.options.includes(x)); break;
      case "ref": if (!refs[f.from]?.has(str(v))) fail("choose one"); value[f.key] = v; break;
      case "refs": { const o = lines(v); if (!o.length || o.some((x) => !refs[f.from]?.has(x))) fail("add at least one"); value[f.key] = o; break; }
      case "rows": {
        const rows = Array.isArray(v) ? v.slice(0, 60) : [];
        if (!rows.length) fail("add at least one row");
        value[f.key] = rows.map((r, i) => { const c = clean(f.fields, r, refs); c.errors.forEach((e) => errors.push(`${f.label}, row ${i + 1}, ${e}`)); return c.value; });
      }
    }
  }
  return { value, errors };
}
