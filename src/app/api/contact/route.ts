import { fail, MAX_CHARS, noStore, oneOf, readJson, sameOrigin } from "@/lib/api";
import { getAuth } from "@/lib/auth";
import { addMessage, scramble } from "@/lib/messages";
import { isEmail, TEXT_MAX, TOPICS } from "@/lib/topics";

/** Leaves a message for the administrator. Works without an account, for people who cannot sign in. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("invalid");
  const raw = await req.text(), body = raw.length <= MAX_CHARS ? readJson(raw) : {}, topic = oneOf(body.topic, TOPICS), text = typeof body.text === "string" ? body.text.trim() : "";
  const user = (await (await getAuth()).api.getSession({ headers: req.headers }))?.user, email = user?.email ?? body.email;
  if (!topic || !text || text.length > TEXT_MAX || !isEmail(email)) return fail("invalid");
  // Vercel sets this header itself, so a visitor cannot choose it.
  const from = user ? user.id : scramble(req.headers.get("x-real-ip") ?? "unknown");
  const ok = await addMessage({ from, ...(user && { userId: user.id, name: user.name }), email, topic, text });
  return ok ? Response.json({ ok: true }, { headers: noStore }) : fail("limit");
}
