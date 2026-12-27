"use server";
import { redirect } from "next/navigation";
import { login, logout, requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { estimateMinutes } from "@/lib/duration";
import { clean, isCollection, SCHEMA, USED_BY, type Refs } from "@/lib/schema";
import type { CollectionName, Exercise, WorkoutItem } from "@/lib/types";

type Doc = { _id: string; [k: string]: unknown };
const coll = async (name: CollectionName) => (await db()).collection<Doc>(name);

export async function loginAction(_: string | null, form: FormData) {
  const error = await login(String(form.get("password") ?? ""));
  if (error) return error;
  redirect("/admin");
}
export async function logoutAction() { await logout(); redirect("/admin"); }

export async function saveAction(collection: string, id: string | null, input: unknown): Promise<{ errors: string[] }> {
  await requireAdmin();
  if (!isCollection(collection)) return { errors: ["Unknown section"] };
  const refs: Refs = {};
  for (const from of ["exercises", "workouts", "recipes"] as const) refs[from] = new Set((await (await coll(from)).find({}, { projection: { _id: 1 } }).toArray()).map((d) => d._id));
  const { value, errors } = clean(SCHEMA[collection].fields, input, refs);

  if (collection === "workouts") {
    const items = value.items as WorkoutItem[];
    items.forEach((i, n) => { if (!i.reps === !i.secs) errors.push(`Exercises, row ${n + 1}: fill in either reps or seconds`); });
    // Length and equipment always follow from the exercises.
    const used = (await (await coll("exercises")).find({ _id: { $in: items.map((i) => i.exercise) } }).toArray()) as unknown as Exercise[];
    value.minutes = estimateMinutes(items);
    value.equipment = [...new Set(used.flatMap((e) => e.equipment))];
  }
  if (errors.length) return { errors };
  const c = await coll(collection);
  if (id) {
    // An optional field that was emptied is missing from the value and must go from the database too.
    const gone = SCHEMA[collection].fields.filter((f) => !(f.key in value)).map((f) => [f.key, ""]);
    const r = await c.updateOne({ _id: id }, { $set: value, ...(gone.length && { $unset: Object.fromEntries(gone) }) });
    if (!r.matchedCount) return { errors: ["This item was deleted in the meantime"] };
  } else {
    const name = ((value.title ?? value.name) as { en: string }).en;
    const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "item";
    await c.insertOne({ _id: `${base}-${crypto.randomUUID().slice(0, 6)}`, ...value });
  }
  redirect(`/admin/${collection}`);
}

export async function deleteAction(collection: string, id: string): Promise<{ errors: string[] }> {
  await requireAdmin();
  if (!isCollection(collection)) return { errors: ["Unknown section"] };
  const use = USED_BY[collection];
  if (use) {
    const users = await (await coll(use[0])).find({ $or: use[1].map((p) => ({ [p]: id })) }).toArray();
    if (users.length) return { errors: [`Still used in: ${users.map((u) => (u.title as { en: string }).en).join(", ")}. Remove it there first.`] };
  }
  await (await coll(collection)).deleteOne({ _id: id });
  redirect(`/admin/${collection}`);
}
