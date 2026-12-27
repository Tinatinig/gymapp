"use server";
import { ObjectId } from "mongodb";
import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { endOfDay, isPremium, validUntil, type Premium } from "@/lib/premium";

/** `until` is the last day of Premium, or null for no end date. "free" ends Premium now. */
export async function setPlan(id: string, to: "free" | { until: string | null }): Promise<boolean> {
  await requireAdmin();
  const until = to === "free" ? null : to?.until;
  if (typeof id !== "string" || !ObjectId.isValid(id) || (until !== null && !validUntil(until))) return false;
  const users = (await db()).collection<Premium & { _id: ObjectId }>("user"), _id = new ObjectId(id), now = new Date();
  const user = await users.findOne({ _id }, { projection: { premiumSince: 1, premiumUntil: 1 } });
  if (!user) return false;
  const active = isPremium(user, now);
  if (to !== "free") await users.updateOne({ _id }, { $set: { premiumUntil: until && endOfDay(until), ...(!active && { premiumSince: now }) } });
  // The dates stay, so the list can show when Premium ended.
  else if (active) await users.updateOne({ _id }, { $set: { premiumUntil: now } });
  refresh();
  return true;
}
