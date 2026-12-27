import "server-only";
import { ObjectId } from "mongodb";
import { challengeDays } from "@/content/challenge-days";
import { getViewer } from "./admin";
import { PREVIEW_DAYS, type Challenge, type Rights } from "./challenges";
import { openToAll } from "./content";
import { db } from "./db";

const users = async () => (await db()).collection<Rights & { _id: ObjectId }>("user");

/** What the signed-in user may see of a challenge. The workouts of locked days never leave the server. */
export async function getChallenge(c: Challenge) {
  const viewer = await getViewer();
  const user = viewer && c.price ? await (await users()).findOne({ _id: new ObjectId(viewer.id) }, { projection: { challenges: 1, challengesAsked: 1 } }) : null;
  const open = !c.price || openToAll() || !!user?.challenges?.[c.id], days = challengeDays[c.id] ?? [];
  return { signedIn: !!viewer, open, asked: !!user?.challengesAsked?.[c.id], days: open ? days : days.slice(0, PREVIEW_DAYS) };
}

/** Asking again keeps the first date. `id` must come from the list of challenges, as it becomes part of a field name. */
export async function askChallenge(userId: string, { id }: Challenge) {
  await (await users()).updateOne({ _id: new ObjectId(userId), [`challenges.${id}`]: null, [`challengesAsked.${id}`]: null }, { $set: { [`challengesAsked.${id}`]: new Date() } });
}
