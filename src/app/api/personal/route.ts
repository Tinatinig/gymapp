import { getUserId } from "@/lib/auth";
import { premiumUnlocked } from "@/lib/content";
import type { Phase } from "@/lib/cycle";
import { createPersonal, listPersonal, removePersonal } from "@/lib/personal-server";
import { REQUEST_MAX, type PersonalError, type PersonalRequest } from "@/lib/personal-types";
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

function parse(raw: string): PersonalRequest | null {
  let body: Record<string, unknown> | null = null;
  try { body = JSON.parse(raw); } catch { /* handled below */ }
  const { kind, lang, phase } = body ?? {}, profile = parseProfile(body?.profile);
  const request = typeof body?.request === "string" ? body.request.trim() : "";
  const known = phase === null ? null : PHASES.find((p) => p === phase);
  if (!profile || known === undefined || (kind !== "workout" && kind !== "meals") || (lang !== "en" && lang !== "ka") || request.length < 3 || request.length > REQUEST_MAX) return null;
  return { kind, lang, request, profile, phase: known };
}

export async function GET(req: Request) {
  const id = await getUserId(req.headers);
  return id ? Response.json(await listPersonal(id), { headers: noStore }) : fail("signIn");
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("invalid");
  const id = await getUserId(req.headers);
  if (!id) return fail("signIn");
  if (!premiumUnlocked()) return fail("locked");
  const raw = await req.text(), body = raw.length <= MAX_CHARS ? parse(raw) : null;
  if (!body) return fail("invalid");
  const result = await createPersonal(id, body);
  return "error" in result ? fail(result.error) : Response.json(result, { headers: noStore });
}

export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return fail("invalid");
  const id = await getUserId(req.headers);
  if (!id) return fail("signIn");
  const ok = await removePersonal(id, new URL(req.url).searchParams.get("id") ?? "");
  return ok ? Response.json({ ok: true }, { headers: noStore }) : fail("invalid", 404);
}
