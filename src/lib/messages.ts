import "server-only";
import { createHmac } from "node:crypto";
import { requireAdmin } from "./admin";
import { db } from "./db";
import type { Topic } from "./topics";

/** `from` only counts messages: the account, or a scrambled internet address that cannot be read back. */
export type Message = { _id: string; from: string; /** Set when she was signed in, so the email is that of the account. */ userId?: string; name?: string; email: string; topic: Topic; text: string; createdAt: Date; done: boolean };
export const messagesCol = async () => (await db()).collection<Message>("messages");

const DAY = 86_400_000, LIMIT = 5;
export const scramble = (address: string) => createHmac("sha256", process.env.BETTER_AUTH_SECRET!).update(address).digest("base64url");
/** False when there were already enough messages today. */
export async function addMessage(m: Pick<Message, "from" | "userId" | "name" | "email" | "topic" | "text">) {
  const all = await messagesCol(), _id = crypto.randomUUID(), createdAt = new Date();
  // The Privacy page promises that messages are kept for a year at most.
  await all.deleteMany({ createdAt: { $lt: new Date(createdAt.getTime() - 365 * DAY) } });
  // Counted after inserting, so parallel requests cannot pass the limit together.
  await all.insertOne({ _id, ...m, createdAt, done: false });
  if ((await all.countDocuments({ from: m.from, createdAt: { $gt: new Date(createdAt.getTime() - DAY) } })) <= LIMIT) return true;
  await all.deleteOne({ _id });
  return false;
}

export async function countOpen() { await requireAdmin(); return (await messagesCol()).countDocuments({ done: false }); }
/** Those without an answer first, then the newest. */
// shortcut: shows the last 200, add pages when there are more
export async function listMessages() {
  await requireAdmin();
  return (await messagesCol()).find({}, { projection: { from: 0 } }).sort({ done: 1, createdAt: -1 }).limit(200).toArray();
}
