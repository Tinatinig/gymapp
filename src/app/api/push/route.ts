import { pushCol } from "@/lib/db";
import { idOf, parseSubscriber, push, validEndpoint } from "@/lib/push-server";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const doc = parseSubscriber(body);
  if (!doc) return Response.json({ error: "Invalid subscription" }, { status: 400 });
  const _id = idOf(doc.subscription.endpoint);
  // The first water reminder comes one full interval after signing up.
  await (await pushCol()).updateOne({ _id }, { $set: { ...doc, updatedAt: new Date() }, $setOnInsert: { sent: { water: Date.now() } } }, { upsert: true });
  if (body.test === true) {
    const text = { ka: "შეხსენებები ჩართულია.", en: "Reminders are on.", es: "Los recordatorios están activados." }[doc.lang];
    if (!(await push({ _id, subscription: doc.subscription }, { body: text, path: `/${doc.lang}/settings`, tag: "test" }))) return Response.json({ error: "Push service refused" }, { status: 502 });
  }
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const body = await req.json().catch(() => null);
  if (!validEndpoint(body?.endpoint)) return Response.json({ error: "Invalid endpoint" }, { status: 400 });
  await (await pushCol()).deleteOne({ _id: idOf(body.endpoint) });
  return Response.json({ ok: true });
}
