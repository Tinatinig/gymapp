import "server-only";
import { MongoClient } from "mongodb";
import type { CollectionName, Collections, L, Lang, Workout } from "./types";
import type { Meals } from "./personal";
import type { Choice, FullDay, PersonalKind } from "./personal-types";
import type { Subscriber } from "./reminders";
import type { SavedState } from "./state";

export type PushDoc = Subscriber & {
  _id: string; lang: Lang; updatedAt: Date;
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } };
};

// Reused across hot reloads and warm serverless invocations.
const g = globalThis as unknown as { _mongo?: Promise<MongoClient> };

export async function db() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set. See README.md.");
  g._mongo ??= new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 5 }).connect().catch((e) => {
    g._mongo = undefined;
    throw e;
  });
  return (await g._mongo).db(process.env.MONGODB_DB || "nami");
}
export const col = async <K extends CollectionName>(name: K) => (await db()).collection<Collections[K]>(name);
export const pushCol = async () => (await db()).collection<PushDoc>("pushSubscriptions");

/** One document per account. `rev` goes up with every save, so two devices cannot silently overwrite each other. */
export type UserStateDoc = { _id: string; rev: number; state: SavedState; updatedAt: Date };
export const userStateCol = async () => (await db()).collection<UserStateDoc>("userState");

export type StoredPlan = { kind: "workout"; workout: Workout } | ({ kind: "meals"; title: L | string; summary: L | string } & Omit<Meals, "title" | "summary">);
/** One plan made for her. The plan is present only while the status is "done". */
export type PersonalDoc = {
  _id: string; userId: string; /** "swap" only records that a new dish was asked for, for the daily limit. */ kind: PersonalKind | "swap" | /** A training week with meals. Its workouts and meals are documents of their own. */ "full"; status: "done" | "deleted";
  createdAt: Date; plan?: StoredPlan; /** What she chose, to make another one. */ made?: Choice; /** Older plans were made from a text and have it instead. */ request?: string;
  /** The library plan this is a copy of. Copies do not count as new plans. */
  base?: string;
  /** Set on the workouts and meals of a full plan: the id of that plan. */
  part?: string;
  full?: { days: FullDay[]; meals: string };
};
/** The address of each photo in Cloudinary, saved when the admin Photos page opens or refreshes after an upload. */
export const photosCol = async () => (await db()).collection<{ _id: string; url: string; createdAt: Date }>("photos");
// shortcut: no index on userId, add one when there are many thousands of plans
export const personalCol = async () => (await db()).collection<PersonalDoc>("personal");
