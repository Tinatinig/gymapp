import type { Phase } from "./cycle.ts";
import type { Profile } from "./plan.ts";
import type { Exercise, Lang, MealDay, Recipe, Workout } from "./types.ts";

/** PATCH /api/personal: a new dish in place of one she does not like. Changing a library plan saves her own copy of it. Answers { id } of her plan. */
export type SwapRequest = { source: "personal" | "library"; id: string; day: number; meal: keyof MealDay; wish: string; lang: Lang; profile: Profile };
/** New dishes one account can ask for in 24 hours, counted apart from whole plans. */
export const SWAP_LIMIT = 15;
export const WISH_MAX = 200;

export type PersonalKind = "workout" | "meals";
export const REQUEST_MAX = 500;
/** New plans one account can make in 24 hours. Every plan costs money, also a failed one. */
export const DAILY_LIMIT = 5;

/** POST /api/personal. The profile comes from the browser and is checked again on the server. */
export type PersonalRequest = { kind: PersonalKind; lang: Lang; request: string; profile: Profile; phase: Phase | null };
/** Errors as { error: PersonalError }: signIn 401, locked 403, invalid 400, limit 429, off 503, failed 502. */
export type PersonalError = "signIn" | "locked" | "invalid" | "limit" | "off" | "failed";
/** What the list shows. GET /api/personal answers { items: PersonalCard[]; left: number }, newest first. POST answers { id }. DELETE /api/personal?id= answers { ok: true }. */
export type PersonalCard = { id: string; kind: PersonalKind; title: string; summary: string; request: string; createdAt: string; minutes?: number; days?: number };

/** getPersonal(id) in personal-server.ts returns one of these for the signed-in owner, otherwise null. */
export type PersonalPlan =
  | { kind: "workout"; request: string; workout: Workout; exercises: Record<string, Exercise> }
  | { kind: "meals"; request: string; title: string; summary: string; days: MealDay[]; recipes: Record<string, Recipe>; portion?: number };
