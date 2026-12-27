import { fail, MAX_CHARS, noStore, oneOf, readJson, rec, sameOrigin } from "@/lib/api";
import { getUserId } from "@/lib/auth";
import { hasPremium } from "@/lib/content";
import { ALLERGENS, MEALS } from "@/lib/types";
import { createPersonal, listPersonal, removePersonal, swapDish } from "@/lib/personal-server";
import { AREAS, EFFORTS, MINUTES, PLACES, PLAN_DAYS, STYLES, type PersonalError, type PersonalRequest, type SwapOption, type SwapRequest } from "@/lib/personal-types";
import { parseProfile } from "@/lib/state";

function parse(raw: string): PersonalRequest | null {
  const body = readJson(raw), c = rec(body.choices), profile = parseProfile(body.profile);
  if (!profile) return null;
  if (body.kind === "workout") {
    const area = oneOf(c.area, AREAS), minutes = oneOf(c.minutes, MINUTES), place = oneOf(c.place, PLACES), effort = oneOf(c.effort, EFFORTS);
    return area && minutes && place && effort ? { kind: "workout", choices: { area, minutes, place, effort }, profile } : null;
  }
  const days = oneOf(c.days, PLAN_DAYS), style = oneOf(c.style, STYLES), avoid = Array.isArray(c.avoid) ? c.avoid : null;
  // An unknown food is refused, not skipped: she would think it was left out.
  if (body.kind !== "meals" || !days || !style || !avoid || avoid.some((a) => !ALLERGENS.includes(a))) return null;
  return { kind: "meals", choices: { days, style, avoid: ALLERGENS.filter((a) => avoid.includes(a)) }, profile };
}

function parseSwap(raw: string): SwapRequest | null {
  const { source: from, id, day, meal: m, profile: p, dish } = readJson(raw), profile = parseProfile(p), meal = oneOf(m, MEALS), source = oneOf(from, ["personal", "library"] as const);
  if (!profile || !meal || !source || typeof id !== "string" || !id || typeof day !== "number" || !Number.isInteger(day) || day < 0 || (dish !== undefined && (typeof dish !== "string" || !dish))) return null;
  return { source, id, day, meal, profile, dish };
}

export async function GET(req: Request) {
  const id = await getUserId(req.headers);
  return id ? Response.json(await listPersonal(id), { headers: noStore }) : fail("signIn");
}

async function make<R>(req: Request, parse: (raw: string) => R | null, run: (userId: string, body: R) => Promise<{ id: string } | { options: SwapOption[] } | { error: PersonalError }>) {
  if (!sameOrigin(req)) return fail("invalid");
  const id = await getUserId(req.headers);
  if (!id) return fail("signIn");
  if (!(await hasPremium())) return fail("locked");
  const raw = await req.text(), body = raw.length <= MAX_CHARS ? parse(raw) : null;
  if (!body) return fail("invalid");
  const result = await run(id, body);
  return "error" in result ? fail(result.error) : Response.json(result, { headers: noStore });
}
export const POST = (req: Request) => make(req, parse, createPersonal);
export const PATCH = (req: Request) => make(req, parseSwap, swapDish);

export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return fail("invalid");
  const id = await getUserId(req.headers);
  if (!id) return fail("signIn");
  const ok = await removePersonal(id, new URL(req.url).searchParams.get("id") ?? "");
  return ok ? Response.json({ ok: true }, { headers: noStore }) : fail("invalid", 404);
}
