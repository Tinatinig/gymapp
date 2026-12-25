import type { CycleInfo } from "./cycle.ts";
import type { Profile } from "./plan.ts";
import { DIETS } from "./types.ts";

export type Note = "period1" | "period2" | "follicular" | "ovulatory" | "luteal1" | "luteal2" | "late";

/** Which note fits this day. Phases that change halfway have two. */
export function noteFor({ phase, day, daysToNext, late }: CycleInfo): Note {
  if (phase === "menstrual") return day <= 2 ? "period1" : "period2";
  if (late) return "late";
  if (phase === "luteal") return daysToNext <= 5 ? "luteal2" : "luteal1";
  return phase;
}

/** The first of these fit every diet and allergy, so there are always enough. Chocolate often contains milk and soy, and traces of nuts. */
const SNACKS = [
  { id: "apricots", diet: "vegan", allergens: [] },
  { id: "lentils", diet: "vegan", allergens: [] },
  { id: "dates", diet: "vegan", allergens: [] },
  { id: "hummus", diet: "vegan", allergens: ["sesame"] },
  { id: "egg", diet: "vegetarian", allergens: ["eggs"] },
  { id: "chocolate", diet: "vegetarian", allergens: ["dairy", "soy", "nuts", "gluten"] },
  { id: "matsoni", diet: "vegetarian", allergens: ["dairy"] },
] as const satisfies { id: string; diet: Profile["diet"]; allergens: string[] }[];

/** Three snacks she can eat, different from one day to the next. */
export function periodSnacks(day: number, p: Pick<Profile, "diet" | "allergies"> | null) {
  const fit = SNACKS.filter((s) => !p || (DIETS.indexOf(s.diet) >= DIETS.indexOf(p.diet) && !s.allergens.some((a) => p.allergies.includes(a))));
  return [0, 1, 2].map((i) => fit[(day - 1 + i) % fit.length].id);
}
