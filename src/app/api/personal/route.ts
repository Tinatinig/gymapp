import { getUserId } from "@/lib/auth";
import { premiumUnlocked } from "@/lib/content";
import type { Phase } from "@/lib/cycle";
import { isLang } from "@/lib/i18n";
import { MEALS } from "@/lib/types";
import { createPersonal, listPersonal, removePersonal, swapDish } from "@/lib/personal-server";
import { REQUEST_MAX, WISH_MAX, type PersonalError, type PersonalRequest, type SwapRequest } from "@/lib/personal-types";
import { parseProfile } from "@/lib/state";

export const maxDuration = 300;

const MAX_CHARS = 10_000;
const PHASES: Phase[] = ["menstrual", "follicular", "ovulatory", "luteal"];
const STATUS: Record<PersonalError, number> = { signIn: 401, locked: 403, invalid: 400, limit: 429, off: 503, failed: 502 };
const noStore = { "cache-control": "no-store" };
const fail = (error: PersonalError, status = STATUS[error]) => Response.json({ error }, { status, headers: noStore });

/** Another site must not spend her plans or delete them. Requests without both headers do not come from a browser. */
function sameOrigin({ headers }: Request) {
  const site = headers.get("sec-fetch-site"), origin = headers.get("origin");
  if (site) return site === "same-origin";
  return !origin || (URL.canParse(origin) && new URL(origin).host === headers.get("host"));
}

function read(raw: string): Record<string, unknown> | null {
  try { return JSON.parse(raw); } catch { return null; }
}
function parse(raw: string): PersonalRequest | null {
  const body = read(raw);
  const { kind, lang, phase } = body ?? {}, profile = parseProfile(body?.profile);
  const request = typeof body?.request === "string" ? body.request.trim() : "";
  const known = phase === null ? null : PHASES.find((p) => p === phase);
  if (!profile || known === undefined || (kind !== "workout" && kind !== "meals") || typeof lang !== "string" || !isLang(lang) || request.length < 3 || request.length > REQUEST_MAX) return null;
  return { kind, lang, request, profile, phase: known };
}

function parseSwap(raw: string): SwapRequest | null {
  const { source, id, day, meal: m, wish, lang, profile: p } = read(raw) ?? {}, profile = parseProfile(p), meal = MEALS.find((x) => x === m);
  if (!profile || !meal || (source !== "personal" && source !== "library") || typeof id !== "string" || !id || typeof day !== "number" || !Number.isInteger(day) || day < 0) return null;
  if (typeof wish !== "string" || wish.length > WISH_MAX || typeof lang !== "string" || !isLang(lang)) return null;
  return { source, id, day, meal, wish: wish.trim(), lang, profile };
}

export async function GET(req: Request) {
  const id = await getUserId(req.headers);
  return id ? Response.json(await listPersonal(id), { headers: noStore }) : fail("signIn");
}

async function make<R>(req: Request, parse: (raw: string) => R | null, run: (userId: string, body: R) => Promise<{ id: string } | { error: PersonalError }>) {
  if (!sameOrigin(req)) return fail("invalid");
  const id = await getUserId(req.headers);
  if (!id) return fail("signIn");
  if (!premiumUnlocked()) return fail("locked");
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
