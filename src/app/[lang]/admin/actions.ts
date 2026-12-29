"use server";
import { ObjectId } from "mongodb";
import { refresh } from "next/cache";
import { getViewer, requireAdmin } from "@/lib/admin";
import { adminRole } from "@/lib/admin-access";
import { PAID } from "@/lib/challenges";
import { isPhotoId, signed } from "@/lib/cloudinary";
import { db, photosCol } from "@/lib/db";
import { messagesCol } from "@/lib/messages";
import { endOfDay, field, isPremium, onTrial, planOf, PLANS, validUntil, type Mama, type PlanKind, type Premium } from "@/lib/premium";

/** `until` is the last day of the plan, or null for no end date. "free" ends it now. */
export async function setPlan(id: string, kind: PlanKind, to: "free" | { until: string | null }): Promise<boolean> {
  await requireAdmin();
  const until = to === "free" ? null : to?.until;
  if (typeof id !== "string" || !ObjectId.isValid(id) || !PLANS.includes(kind) || (until !== null && !validUntil(until))) return false;
  const users = (await db()).collection<Premium & Mama & { _id: ObjectId }>("user"), _id = new ObjectId(id), now = new Date();
  const user = await users.findOne({ _id });
  if (!user) return false;
  const plan = planOf(user, kind), active = isPremium(plan, now), since = field(kind, "premiumSince"), end = field(kind, "premiumUntil"), asked = field(kind, "premiumRequestedAt");
  // Premium given during the free week starts now, so it no longer counts as the free week.
  if (to !== "free") await users.updateOne({ _id }, { $set: { [end]: until && endOfDay(until), ...((!active || onTrial(plan, now)) && { [since]: now }) }, $unset: { [asked]: "" } });
  // The dates stay, so the list can show when Premium ended.
  else await users.updateOne({ _id }, { ...(active && { $set: { [end]: now } }), $unset: { [asked]: "" } });
  refresh();
  return true;
}

/** Opens a paid challenge for good, or closes it and answers her request with no. */
export async function setChallenge(user: string, id: string, open: boolean): Promise<boolean> {
  await requireAdmin();
  const c = PAID.find((p) => p.id === id);
  if (typeof user !== "string" || !ObjectId.isValid(user) || !c || typeof open !== "boolean") return false;
  const own = `challenges.${c.id}`, asked = `challengesAsked.${c.id}`;
  const { matchedCount } = await (await db()).collection("user").updateOne({ _id: new ObjectId(user) }, open ? { $set: { [own]: new Date() }, $unset: { [asked]: "" } } : { $unset: { [own]: "", [asked]: "" } });
  refresh();
  return matchedCount > 0;
}

/** Turns admin access on or off. Only an owner can do this, and owners themselves cannot be changed here. */
export async function setAdmin(id: string, on: boolean): Promise<boolean> {
  if ((await getViewer())?.admin !== "owner") return false;
  if (typeof id !== "string" || !ObjectId.isValid(id) || typeof on !== "boolean") return false;
  const users = (await db()).collection<{ _id: ObjectId; email: string; emailVerified: boolean; adminSince?: Date }>("user"), _id = new ObjectId(id);
  const user = await users.findOne({ _id }, { projection: { email: 1, emailVerified: 1 } });
  if (!user || adminRole(user, process.env.ADMIN_EMAIL) === "owner") return false;
  await users.updateOne({ _id }, on ? { $set: { adminSince: new Date() } } : { $unset: { adminSince: "" } });
  refresh();
  return true;
}

export async function setMessageDone(id: string, done: boolean): Promise<boolean> {
  await requireAdmin();
  if (typeof id !== "string" || typeof done !== "boolean") return false;
  const { matchedCount } = await (await messagesCol()).updateOne({ _id: id }, { $set: { done } });
  refresh();
  return matchedCount > 0;
}
export async function deleteMessage(id: string): Promise<boolean> {
  await requireAdmin();
  if (typeof id !== "string") return false;
  const { deletedCount } = await (await messagesCol()).deleteOne({ _id: id });
  refresh();
  return deletedCount > 0;
}

export async function deletePhoto(id: string): Promise<"ok" | "used" | "failed"> {
  await requireAdmin();
  if (!isPhotoId(id)) return "failed";
  if (await (await db()).collection("exercises").findOne({ images: { $regex: id } })) return "used";
  const to = signed("destroy", { public_id: id, invalidate: "true" });
  if (!to) return "failed";
  const r = await fetch(to.url, { method: "POST", body: new URLSearchParams(to.fields) });
  if (!r.ok) return "failed";
  await (await photosCol()).deleteOne({ _id: id });
  refresh();
  return "ok";
}
