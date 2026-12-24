import "server-only";
import { MongoClient } from "mongodb";
import type { CollectionName, Collections } from "./types";
import type { Subscriber } from "./reminders";
import type { SavedState } from "./state";

export type PushDoc = Subscriber & {
  _id: string; lang: "en" | "ka"; updatedAt: Date;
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
