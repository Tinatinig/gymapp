import "server-only";
import type { ObjectId } from "mongodb";
import { requireAdmin } from "./admin";
import { PAID, type Rights } from "./challenges";
import { addDays } from "./dates";
import { db, personalCol } from "./db";
import { adminDay, planInfo, planOf, PLANS, type Mama, type Premium } from "./premium";
import type { Signup } from "./signup";

type UserDoc = Signup & Rights & Premium & Mama & { _id: ObjectId; name: string; email: string; createdAt: Date };
const DAY = 86_400_000;

/** How often each value occurs, most frequent first. A missing value is counted under "". */
function tally(values: (string | undefined)[]) {
  const n = new Map<string, number>();
  for (const v of values) n.set(v ?? "", (n.get(v ?? "") ?? 0) + 1);
  return [...n].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n);
}

/** Counts about accounts and plans. Health data is never read here: the Privacy page says that the admin does not see it. */
export async function growth() {
  await requireAdmin();
  const d = await db(), now = new Date(), since = (days: number) => new Date(now.getTime() - days * DAY);
  const seen = async (days: number) => (await d.collection("session").distinct("userId", { updatedAt: { $gt: since(days) } })).length;
  const [users, methods, seen7, seen30, made] = await Promise.all([
    // shortcut: loads a few fields of every user, count in the database when there are many thousands
    d.collection<UserDoc>("user").find({}, { projection: { createdAt: 1, premiumSince: 1, premiumUntil: 1, premiumRequestedAt: 1, trialSince: 1, mamaSince: 1, mamaUntil: 1, mamaRequestedAt: 1, mamaTrialSince: 1, challenges: 1, challengesAsked: 1, signupCountry: 1, signupDevice: 1 } }).toArray(),
    d.collection("account").aggregate<{ _id: string; n: number }>([{ $group: { _id: "$providerId", n: { $sum: 1 } } }]).toArray(),
    seen(7), seen(30),
    // Deleted plans count too: they were made.
    (await personalCol()).aggregate<{ _id: string; n: number }>([{ $match: { createdAt: { $gt: since(30) }, kind: { $in: ["workout", "meals", "full"] }, base: { $exists: false }, part: { $exists: false } } }, { $group: { _id: "$kind", n: { $sum: 1 } } }]).toArray(),
  ]);
  // Both plans of each user, so a woman with a paid and a free one is counted once, as paid.
  const plans = users.map((u) => PLANS.map((kind) => planInfo(planOf(u, kind), now))), paid = plans.filter((p) => p.some((x) => x.active && !x.trial)).length, some = plans.filter((p) => p.some((x) => x.active)).length, first = addDays(adminDay(now), -29), joined = tally(users.map((u) => adminDay(u.createdAt)));
  const count = (list: { _id: string; n: number }[], id: string) => list.find((x) => x._id === id)?.n ?? 0;
  return {
    users: users.length, new7: users.filter((u) => u.createdAt > since(7)).length, new30: users.filter((u) => u.createdAt > since(30)).length,
    signups: Array.from({ length: 30 }, (_, i) => addDays(first, i)).map((date) => ({ date, n: joined.find((x) => x.name === date)?.n ?? 0 })),
    seen7, seen30,
    trial: some - paid, premium: paid, free: users.length - some,
    requests: users.filter((u, i) => plans[i].some((p) => p.asked) || PAID.some((c) => u.challengesAsked?.[c.id])).length,
    ending: plans.filter((p) => p.some((x) => x.left !== undefined && x.left <= 7)).length,
    google: count(methods, "google"), email: count(methods, "credential"),
    countries: tally(users.map((u) => u.signupCountry)), devices: tally(users.map((u) => u.signupDevice)),
    made: { workout: count(made, "workout"), meals: count(made, "meals"), full: count(made, "full") },
    challenges: PAID.map(({ id }) => ({ id, n: users.filter((u) => u.challenges?.[id]).length })),
  };
}

export async function newestUsers(n: number) {
  await requireAdmin();
  const users = await (await db()).collection<UserDoc>("user").find({}, { projection: { name: 1, email: 1, createdAt: 1 } }).sort({ createdAt: -1 }).limit(n).toArray();
  return users.map(({ name, email, createdAt }) => ({ name, email, createdAt }));
}
