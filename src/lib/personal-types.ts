import type { Profile } from "./plan.ts";
import type { Exercise, L, MealDay, Recipe, Workout } from "./types.ts";

export const AREAS = ["full", "legs", "core", "upper", "back"] as const;
export const MINUTES = [15, 25, 40] as const;
export const PLACES = ["none", "own", "gym"] as const;
export const EFFORTS = ["gentle", "normal", "hard"] as const;
export const PLAN_DAYS = [3, 7] as const;
export const STYLES = ["any", "quick", "protein"] as const;
export type WorkoutChoices = { area: (typeof AREAS)[number]; minutes: (typeof MINUTES)[number]; place: (typeof PLACES)[number]; effort: (typeof EFFORTS)[number] };
export type MealChoices = { days: (typeof PLAN_DAYS)[number]; style: (typeof STYLES)[number]; /** Allergens to leave out in this plan only. */ avoid: string[] };
export type PersonalKind = "workout" | "meals";
export type Choice = { kind: "workout"; choices: WorkoutChoices } | { kind: "meals"; choices: MealChoices };

/** POST /api/personal. The profile comes from the browser and is checked again on the server. */
export type PersonalRequest = Choice & { profile: Profile };
/** PATCH /api/personal: another dish in place of one she does not like. Without `dish` it answers { options: SwapOption[] } and changes nothing.
 *  With it the plan is changed and it answers { id } of her plan. Changing a library plan saves her own copy of it. */
export type SwapOption = Pick<Recipe, "title" | "kcal" | "protein" | "carbs" | "fat" | "minutes" | "diet" | "photo"> & { id: string };
export type SwapRequest = { dish?: string; source: "personal" | "library"; id: string; day: number; meal: keyof MealDay; profile: Profile };
/** New plans and new dishes one account can make in 24 hours, against abuse. */
export const DAILY_LIMIT = 20, SWAP_LIMIT = 50;

/** POST /api/premium with { profile, choices }: a week of workouts on her training days and seven days of meals. */
export type FullChoices = Pick<WorkoutChoices, "area" | "minutes" | "place"> & Pick<MealChoices, "style">;
export type FullRequest = { profile: Profile; choices: FullChoices };
export const FULL_LIMIT = 5;
/** `day` counts from Sunday, 0. */
export type FullDay = { day: number; id: string };
/** What the Premium page shows. Before Premium it has no ids, exercises or recipes, only titles and numbers. */
export type FullPlan = {
  days: { day: number; id?: string; title: L; minutes: number; moves: number; type: Workout["type"]; /** The exercise in its picture. */ photo?: string }[];
  meals: { id?: string; summary: L; days: number; first: (Pick<Recipe, "title" | "photo" | "kcal" | "protein" | "carbs" | "fat"> & { meal: keyof MealDay })[] };
};

/** Errors as { error: PersonalError }: signIn 401, locked 403, invalid 400, limit 429, few 422 (not enough dishes or exercises fit), failed 500. */
export type PersonalError = "signIn" | "locked" | "invalid" | "limit" | "few" | "failed";
/** What the list shows. GET /api/personal answers { items: PersonalCard[]; left: number }, newest first. POST answers { id }. DELETE /api/personal?id= answers { ok: true }. */
export type PersonalCard = { id: string; kind: PersonalKind; title: L; summary: L; minutes?: number; days?: number };

/** getPersonal(id) in personal-server.ts returns one of these for the signed-in owner, otherwise null. `request` is text from older plans. */
export type PersonalPlan = { request: string; made?: Choice } & (
  | { kind: "workout"; workout: Workout; exercises: Record<string, Exercise> }
  | { kind: "meals"; title: L; summary: L; days: MealDay[]; recipes: Record<string, Recipe>; portion?: number });
