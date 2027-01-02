import "server-only";
import type { ObjectId } from "mongodb";
import { requireAdmin } from "./admin";
import { PAID, type Rights } from "./challenges";
import { addDays } from "./dates";
import { db } from "./db";
import { adminDay, planInfo, planOf, PLANS, type Mama, type Premium } from "./premium";
import { accountSource, type Signup } from "./signup";
import { period } from "./traffic";

type UserDoc = Signup & Rights & Premium & Mama & { _id: ObjectId; name: string; email: string; createdAt: Date };
const DAY = 86_400_000;

/** Counts about accounts and plans, with the accounts made in the last `days` Georgian days. Health data is never read here: the Privacy page says that the admin does not see it. */
export async function growth(days: number) {
  await requireAdmin();
  const d = await db(), now = new Date(), { from, today, before } = period(days);
  const [docs, active] = await Promise.all([
    // shortcut: loads a few fields of every user, count in the database when there are many thousands
    d.collection<UserDoc>("user").find({}, { projection: { createdAt: 1, premiumSince: 1, premiumUntil: 1, premiumRequestedAt: 1, trialSince: 1, mamaSince: 1, mamaUntil: 1, mamaRequestedAt: 1, mamaTrialSince: 1, challenges: 1, challengesAsked: 1, signupDevice: 1, signupSource: 1 } }).toArray(),
    d.collection("session").distinct("userId", { updatedAt: { $gt: new Date(now.getTime() - 7 * DAY) } }),
  ]);
  // Both plans of each user, so a woman with a paid and a free one is counted once, as paid.
  const users = docs.map((u) => {
    const plans = PLANS.map((kind) => planInfo(planOf(u, kind), now)), premium = plans.some((p) => p.active && !p.trial);
    return { day: adminDay(u.createdAt), source: accountSource(u), premium, trial: !premium && plans.some((p) => p.active), tried: !!(u.trialSince || u.mamaTrialSince),
      asked: plans.some((p) => p.asked) || PAID.some((c) => u.challengesAsked?.[c.id]), ending: plans.some((p) => p.left !== undefined && p.left <= 7), challenges: u.challenges };
  });
  const perDay = (first: string, last: string) => { const out: number[] = []; for (let day = first; day <= last; day = addDays(day, 1)) out.push(users.filter((u) => u.day === day).length); return out; };
  const count = (is: (u: (typeof users)[number]) => unknown) => users.filter(is).length;
  return {
    users: users.length, active: active.length, trial: count((u) => u.trial), premium: count((u) => u.premium), requests: count((u) => u.asked), ending: count((u) => u.ending),
    challenges: PAID.map(({ id }) => ({ id, n: count((u) => u.challenges?.[id]) })),
    joined: users.filter((u) => u.day >= from), days: perDay(from, today), old: perDay(before, addDays(from, -1)),
  };
}

export async function newestUsers(n: number) {
  await requireAdmin();
  const users = await (await db()).collection<UserDoc>("user").find({}, { projection: { name: 1, email: 1, createdAt: 1, signupDevice: 1, signupSource: 1 } }).sort({ createdAt: -1 }).limit(n).toArray();
  return users.map((u) => ({ name: u.name, email: u.email, createdAt: u.createdAt, source: accountSource(u) }));
}
