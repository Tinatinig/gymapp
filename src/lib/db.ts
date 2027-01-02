import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { MongoClient } from "mongodb";
import type { CollectionName, Collections, L, Lang, Workout } from "./types";
import type { Meals } from "./personal";
import type { Choice, FullDay, PersonalKind } from "./personal-types";
import type { Subscriber } from "./reminders";
import { adminDay } from "./premium";
import type { SavedState } from "./state";
import type { Visit } from "./visits";

export type PushDoc = Subscriber & {
  _id: string; lang: Lang; updatedAt: Date;
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } };
};

// Reused across hot reloads and warm serverless invocations.
const g = globalThis as unknown as { _mongo?: Promise<MongoClient>; _visitsIndex?: Promise<string>; _salt?: { day: string; salt: string } };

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

export type VisitDoc = Visit & { _id: string };
/** Opened pages, for the Statistics page of the admin. The Privacy page promises that they are kept for one year. */
export const visitsCol = async () => {
  const all = (await db()).collection<VisitDoc>("visits");
  await (g._visitsIndex ??= all.createIndex({ at: 1 }, { expireAfterSeconds: 365 * 86_400 }).catch((e) => { g._visitsIndex = undefined; throw e; }));
  return all;
};
/** Random and new every day. The old one is deleted, so nobody can be followed from one day to the next. */
async function saltOf(day: string) {
  if (g._salt?.day !== day) {
    const salts = (await db()).collection<{ _id: string; salt: string }>("visitSalts");
    const doc = await salts.findOneAndUpdate({ _id: day }, { $setOnInsert: { salt: randomBytes(32).toString("base64url") } }, { upsert: true, returnDocument: "after" });
    await salts.deleteMany({ _id: { $lt: day } });
    g._salt = { day, salt: doc!.salt };
  }
  return g._salt!.salt;
}
/** `who` is her internet address and browser. Only a scrambled code of it is stored. */
export async function saveVisit(who: string, visit: Omit<Visit, "at" | "visitor">) {
  const at = new Date(), visitor = createHmac("sha256", await saltOf(adminDay(at))).update(who).digest("base64url").slice(0, 22), all = await visitsCol();
  const _id = crypto.randomUUID();
  // At most 40 pages a minute, against someone who tries to fill the database. Counted after inserting, so parallel requests cannot pass together.
  await all.insertOne({ _id, at, visitor, ...visit });
  if ((await all.countDocuments({ at: { $gt: new Date(+at - 60_000) }, visitor })) > 40) await all.deleteOne({ _id });
}
