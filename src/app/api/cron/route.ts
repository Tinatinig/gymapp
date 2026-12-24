import type { Filter } from "mongodb";
import { pushCol, type PushDoc } from "@/lib/db";
import { push, safeEqual } from "@/lib/push-server";
import { dueReminders, message } from "@/lib/reminders";

export const maxDuration = 60;

/** Called every few minutes by the external scheduler. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !safeEqual(req.headers.get("authorization") ?? "", `Bearer ${secret}`)) return new Response("Unauthorized", { status: 401 });
  const col = await pushCol();
  const now = new Date();
  let sent = 0, failed = 0;

  async function handle(doc: PushDoc) {
    for (const { kind, mark, daysLeft } of dueReminders(doc, now)) {
      // Claim the reminder first: if two runs overlap, only one of them sends it.
      const field = `sent.${kind}`, before = doc.sent[kind];
      const claim = await col.updateOne({ _id: doc._id, [field]: before ?? { $exists: false } } as Filter<PushDoc>, { $set: { [field]: mark } });
      if (!claim.modifiedCount) continue;
      if (await push(doc, { ...message(kind, doc.lang, daysLeft), tag: kind })) sent++; else failed++;
    }
  }
  let batch: PushDoc[] = [];
  const flush = async () => {
    const results = await Promise.allSettled(batch.map(handle));
    for (const r of results) if (r.status === "rejected") { failed++; console.error("reminder failed", r.reason); }
    batch = [];
  };
  for await (const doc of col.find()) { batch.push(doc); if (batch.length === 25) await flush(); }
  await flush();
  return Response.json({ sent, failed });
}
