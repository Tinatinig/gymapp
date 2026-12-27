import { fail, MAX_CHARS, noStore, readJson, sameOrigin } from "@/lib/api";
import { getUserId } from "@/lib/auth";
import { askChallenge } from "@/lib/challenge-server";
import { PAID } from "@/lib/challenges";

/** Asks the administrator to open a paid challenge. Nothing is charged. */
export async function PUT(req: Request) {
  if (!sameOrigin(req)) return fail("invalid");
  const userId = await getUserId(req.headers);
  if (!userId) return fail("signIn");
  const raw = await req.text(), { id } = raw.length <= MAX_CHARS ? readJson(raw) : {}, challenge = PAID.find((c) => c.id === id);
  if (!challenge) return fail("invalid");
  await askChallenge(userId, challenge);
  return Response.json({ ok: true }, { headers: noStore });
}
