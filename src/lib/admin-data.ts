import "server-only";
import type { Filter, ObjectId } from "mongodb";
import { requireAdmin } from "./admin";
import { db } from "./db";
import type { Signup } from "./signup";

export const PAGE = 50, SHOW = ["all", "premium", "free", "new"] as const;
export type Show = (typeof SHOW)[number];
type UserDoc = Signup & { _id: ObjectId; name: string; email: string; createdAt: Date; premium?: boolean };

/** Contact and sign-up details only. Health data stays out of the admin page. */
export async function listUsers({ q, show, page, oldest }: { q: string; show: Show; page: number; oldest: boolean }) {
  await requireAdmin();
  const d = await db(), users = d.collection<UserDoc>("user"), since = new Date(Date.now() - 7 * 86_400_000);
  const only: Record<Show, Filter<UserDoc>> = { all: {}, premium: { premium: true }, free: { premium: { $ne: true } }, new: { createdAt: { $gt: since } } };
  const text = { $regex: q.slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const match = (s: Show): Filter<UserDoc> => ({ ...only[s], ...(q && { $or: [{ name: text }, { email: text }] }) }), order = oldest ? 1 : -1;
  const [counts, docs] = await Promise.all([
    Promise.all(SHOW.map((s) => users.countDocuments(match(s)))),
    users.find(match(show), { projection: { name: 1, email: 1, createdAt: 1, premium: 1, signupCountry: 1, signupCity: 1, signupDevice: 1 } }).sort({ createdAt: order, _id: order }).skip((page - 1) * PAGE).limit(PAGE).toArray(),
  ]);
  const mine = { userId: { $in: docs.map((u) => u._id) } };
  const [accounts, seen] = await Promise.all([
    d.collection<{ userId: ObjectId; providerId: string }>("account").find(mine, { projection: { userId: 1, providerId: 1 } }).toArray(),
    d.collection("session").aggregate<{ _id: ObjectId; at: Date }>([{ $match: mine }, { $group: { _id: "$userId", at: { $max: "$updatedAt" } } }]).toArray(),
  ]);
  return {
    counts: Object.fromEntries(SHOW.map((s, i) => [s, counts[i]])) as Record<Show, number>,
    rows: docs.map(({ _id, ...u }) => ({ ...u, id: String(_id), isNew: u.createdAt > since, google: accounts.some((a) => a.userId.equals(_id) && a.providerId === "google"), seen: seen.find((s) => s._id.equals(_id))?.at })),
  };
}
