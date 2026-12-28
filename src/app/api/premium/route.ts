import { fail, MAX_CHARS, noStore, oneOf, readJson, rec, sameOrigin } from "@/lib/api";
import { getUserId } from "@/lib/auth";
import { askPremium, createFull, tryPremium } from "@/lib/personal-server";
import { AREAS, MINUTES, PLACES, STYLES } from "@/lib/personal-types";
import { parseProfile } from "@/lib/state";

/** Makes a training week with a meal plan. Everyone with an account may, but without Premium she sees only a preview. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("invalid");
  const id = await getUserId(req.headers);
  if (!id) return fail("signIn");
  const raw = await req.text(), body = raw.length <= MAX_CHARS ? readJson(raw) : {}, c = rec(body.choices), profile = parseProfile(body.profile);
  const area = oneOf(c.area, AREAS), minutes = oneOf(c.minutes, MINUTES), place = oneOf(c.place, PLACES), style = oneOf(c.style, STYLES);
  if (!profile || !area || !minutes || !place || !style) return fail("invalid");
  const result = await createFull(id, { profile, choices: { area, minutes, place, style } });
  return "error" in result ? fail(result.error) : Response.json(result, { headers: noStore });
}

/** Starts the free week with `{ trial: true }`, or asks the administrator for Premium. Nothing is charged. */
export async function PUT(req: Request) {
  if (!sameOrigin(req)) return fail("invalid");
  const id = await getUserId(req.headers);
  if (!id) return fail("signIn");
  if (rec(readJson((await req.text()).slice(0, 100))).trial === true) {
    if (!(await tryPremium(id))) return fail("invalid");
  } else await askPremium(id);
  return Response.json({ ok: true }, { headers: noStore });
}
