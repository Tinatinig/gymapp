import "server-only";
import type { PersonalError } from "./personal-types";

export const MAX_CHARS = 10_000;
const STATUS: Record<PersonalError, number> = { signIn: 401, locked: 403, invalid: 400, limit: 429, few: 422, failed: 500 };
export const noStore = { "cache-control": "no-store" };
export const fail = (error: PersonalError, status = STATUS[error]) => Response.json({ error }, { status, headers: noStore });

/** Another site must not spend her plans or delete them. Requests without both headers do not come from a browser. */
export function sameOrigin({ headers }: Request) {
  const site = headers.get("sec-fetch-site"), origin = headers.get("origin");
  if (site) return site === "same-origin";
  return !origin || (URL.canParse(origin) && new URL(origin).host === headers.get("host"));
}

type Rec = Record<string, unknown>;
export const rec = (v: unknown): Rec => (v && typeof v === "object" ? (v as Rec) : {});
export const readJson = (raw: string) => { try { return rec(JSON.parse(raw)); } catch { return {}; } };
export const oneOf = <V,>(v: unknown, options: readonly V[]) => options.find((o) => o === v);
