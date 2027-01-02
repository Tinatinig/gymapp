import "server-only";
import type { Filter, ObjectId } from "mongodb";
import { requireAdmin } from "./admin";
import { adminRole, ownerEmails } from "./admin-access";
import { PAID, type Rights } from "./challenges";
import { db } from "./db";
import { adminDay, field, planInfo, planOf, PLANS, type Mama, type PlanKind } from "./premium";
import { accountSource, type Signup } from "./signup";

export const PAGE = 50, SHOW = ["all", "asked", "premium", "free", "new", "admins"] as const;
/** `until` is the last day of Premium. */
export const SORTS = ["joined", "name", "until", "seen"] as const;
export type Show = (typeof SHOW)[number];
type UserDoc = Signup & Rights & Mama & { _id: ObjectId; name: string; email: string; emailVerified: boolean; adminSince?: Date; createdAt: Date; premiumSince?: Date; premiumUntil?: Date | null; premiumRequestedAt?: Date; trialSince?: Date };

const dayOf = (at?: Date) => at && adminDay(at);
/** Contact and sign-up details only. Health data stays out of the admin page. */
export async function listUsers({ q, show, page, sort, up }: { q: string; show: Show; page: number; sort: (typeof SORTS)[number]; up: boolean }) {
  await requireAdmin();
  const d = await db(), users = d.collection<UserDoc>("user"), now = new Date(), since = new Date(now.getTime() - 7 * 86_400_000);
  // The same rule as hasAny.
  const runs = (kind: PlanKind) => { const end = field(kind, "premiumUntil"); return { [field(kind, "premiumSince")]: { $type: "date" }, $or: [{ [end]: null }, { [end]: { $gt: now } }] }; };
  const active = { $or: PLANS.map(runs) } as Filter<UserDoc>;
  const only: Record<Show, Filter<UserDoc>> = { all: {}, asked: { $or: [...PLANS.map((kind) => ({ [field(kind, "premiumRequestedAt")]: { $type: "date" } })), ...PAID.map((c) => ({ [`challengesAsked.${c.id}`]: { $type: "date" } }))] } as Filter<UserDoc>, premium: active, free: { $nor: [active] }, new: { createdAt: { $gt: since } },
    // The same rule as adminRole.
    admins: { $or: [{ adminSince: { $type: "date" } }, { emailVerified: true, email: { $in: ownerEmails(process.env.ADMIN_EMAIL) } }] } };
  const text = { $regex: q.slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const match = (s: Show): Filter<UserDoc> => ({ $and: [only[s], q ? { $or: [{ name: text }, { email: text }] } : {}] }), order = up ? 1 : -1;
  // Without an end date Premium lasts longest. Those who never had it always come last, and so do those who signed out.
  const never = new Date(up ? 8.64e15 : 0);
  const by = { joined: "$createdAt", name: { $toLower: { $ifNull: ["$name", "$email"] } }, until: { $cond: [{ $not: ["$premiumSince"] }, never, { $ifNull: ["$premiumUntil", new Date("9999-01-01")] }] }, seen: { $ifNull: [{ $max: "$sessions.updatedAt" }, never] } }[sort];
  const [counts, docs] = await Promise.all([
    Promise.all(SHOW.map((s) => users.countDocuments(match(s)))),
    users.aggregate<UserDoc>([
      { $match: match(show) },
      ...(sort === "seen" ? [{ $lookup: { from: "session", localField: "_id", foreignField: "userId", pipeline: [{ $project: { updatedAt: 1 } }], as: "sessions" } }] : []),
      { $set: { by } }, { $sort: { by: order, _id: order } }, { $skip: (page - 1) * PAGE }, { $limit: PAGE },
      { $project: { name: 1, email: 1, emailVerified: 1, adminSince: 1, createdAt: 1, premiumSince: 1, premiumUntil: 1, premiumRequestedAt: 1, trialSince: 1, mamaSince: 1, mamaUntil: 1, mamaRequestedAt: 1, mamaTrialSince: 1, challenges: 1, challengesAsked: 1, signupCountry: 1, signupCity: 1, signupDevice: 1, signupSource: 1 } },
    ]).toArray(),
  ]);
  const mine = { userId: { $in: docs.map((u) => u._id) } };
  const [accounts, seen] = await Promise.all([
    d.collection<{ userId: ObjectId; providerId: string }>("account").find(mine, { projection: { userId: 1, providerId: 1 } }).toArray(),
    d.collection("session").aggregate<{ _id: ObjectId; at: Date }>([{ $match: mine }, { $group: { _id: "$userId", at: { $max: "$updatedAt" } } }]).toArray(),
  ]);
  return {
    counts: Object.fromEntries(SHOW.map((s, i) => [s, counts[i]])) as Record<Show, number>,
    rows: docs.map(({ _id, premiumSince, premiumUntil, premiumRequestedAt, trialSince, mamaSince, mamaUntil, mamaRequestedAt, mamaTrialSince, challenges, challengesAsked, adminSince, ...u }) => ({ ...u, source: accountSource(u), role: adminRole({ ...u, adminSince }, process.env.ADMIN_EMAIL), challenges: PAID.map(({ id }) => ({ id, open: dayOf(challenges?.[id]), asked: dayOf(challengesAsked?.[id]) })), plan: planInfo({ premiumSince, premiumUntil, premiumRequestedAt, trialSince }, now), mama: planInfo(planOf({ mamaSince, mamaUntil, mamaRequestedAt, mamaTrialSince }, "mama"), now), id: String(_id), isNew: u.createdAt > since, google: accounts.some((a) => a.userId.equals(_id) && a.providerId === "google"), seen: seen.find((s) => s._id.equals(_id))?.at })),
  };
}
