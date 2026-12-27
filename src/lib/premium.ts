import { diffDays, isDate, localParts } from "./dates.ts";

type When = Date | string | null | undefined;
/** Stored on the account. No `premiumUntil` means no end date. A start with a past end means Premium has ended. */
export type Premium = { premiumSince?: When; premiumUntil?: When; /** When she asked for it. Removed once the admin answers. */ premiumRequestedAt?: When };
/** A month of Premium. */
export const PRICE = "$9.99";

export const isPremium = (u: Premium | null | undefined, now = new Date()) => !!u?.premiumSince && (!u.premiumUntil || new Date(u.premiumUntil) > now);

/** Plans start and end by the Georgian calendar, like all dates on the admin page. */
export const adminDay = (at: Date) => localParts(at, "Asia/Tbilisi").date;
/** Premium lasts through the whole last day. */
export const endOfDay = (date: string) => new Date(`${date}T23:59:59.999+04:00`);
export const validUntil = (v: unknown, now = new Date()): v is string => isDate(v) && v >= adminDay(now) && v < "2100";

/** 31 January plus one month is the last day of February. */
export function addMonths(iso: string, n: number) {
  const [y, m, d] = iso.split("-").map(Number), last = new Date(Date.UTC(y, m + n, 0));
  last.setUTCDate(Math.min(d, last.getUTCDate()));
  return last.toISOString().slice(0, 10);
}

export type PlanInfo = { active: boolean; since?: string; until?: string; /** Days after today. */ left?: number; /** The day she asked for Premium. */ asked?: string };
export function planInfo(u: Premium, now = new Date()): PlanInfo {
  const active = isPremium(u, now), day = (v: When) => (v ? adminDay(new Date(v)) : undefined), until = day(u.premiumUntil);
  return { active, since: day(u.premiumSince), until, left: active && until ? diffDays(adminDay(now), until) : undefined, asked: day(u.premiumRequestedAt) };
}
