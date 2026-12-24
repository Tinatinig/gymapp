import { MongoServerError } from "mongodb";
import { getUserId } from "@/lib/auth";
import { userStateCol } from "@/lib/db";
import { parseState } from "@/lib/state";

const MAX_BYTES = 2_000_000;
const noStore = { headers: { "cache-control": "no-store" } };
const unauthorized = () => Response.json({ error: "Sign in first" }, { status: 401 });

async function current(_id: string) {
  const doc = await (await userStateCol()).findOne({ _id });
  return { userId: _id, rev: doc?.rev ?? 0, state: doc?.state ?? null };
}

export async function GET(req: Request) {
  const id = await getUserId(req.headers);
  return id ? Response.json(await current(id), noStore) : unauthorized();
}

/** Saves only on top of the version the browser last saw; otherwise answers 409 with the newer one. */
export async function PUT(req: Request) {
  const id = await getUserId(req.headers);
  if (!id) return unauthorized();
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return Response.json({ error: "Too large" }, { status: 413 });
  let body: { userId?: unknown; rev?: unknown; state?: unknown } | null = null;
  try { body = JSON.parse(raw); } catch { /* handled below */ }
  const rev = body?.rev;
  if (!body?.state || typeof rev !== "number" || !Number.isInteger(rev) || rev < 0) return Response.json({ error: "Invalid data" }, { status: 400 });
  // Another tab may have switched accounts since this page loaded.
  if (body.userId !== id) return unauthorized();

  const col = await userStateCol();
  const next = { rev: rev + 1, state: parseState(body.state), updatedAt: new Date() };
  if (rev === 0) {
    try {
      await col.insertOne({ _id: id, ...next });
      return Response.json({ rev: next.rev }, noStore);
    } catch (e) {
      if (!(e instanceof MongoServerError && e.code === 11000)) throw e;
    }
  } else if ((await col.updateOne({ _id: id, rev }, { $set: next })).matchedCount) {
    return Response.json({ rev: next.rev }, noStore);
  }
  return Response.json(await current(id), { status: 409, ...noStore });
}
