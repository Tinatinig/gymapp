import { addDays, diffDays, isDate, localParts } from "./dates.ts";

type When = Date | string | null | undefined;
/** Stored on the account. No `premiumUntil` means no end date. A start with a past end means Premium has ended. */
export type Premium = { premiumSince?: When; premiumUntil?: When; /** When she asked for it. Removed once the admin answers. */ premiumRequestedAt?: When; /** When her free week started. Kept for good, so each account gets one. */ trialSince?: When };
/** A month of Premium. */
export const PRICE = "$9.99";
export const TRIAL_DAYS = 7;

/** Two plans that are asked for, tried and paid apart. Mama also opens everything in Premium. */
export const PLANS = ["premium", "mama"] as const;
export type PlanKind = (typeof PLANS)[number];
export const PRICES: Record<PlanKind, string> = { premium: PRICE, mama: "$11.99" };
/** The same four dates for the pregnancy and after-birth plan. */
export type Mama = { mamaSince?: When; mamaUntil?: When; mamaRequestedAt?: When; mamaTrialSince?: When };
const FIELD = { premiumSince: "mamaSince", premiumUntil: "mamaUntil", premiumRequestedAt: "mamaRequestedAt", trialSince: "mamaTrialSince" } as const satisfies Record<keyof Premium, keyof Mama>;
/** Where a plan keeps one of its dates on the account. */
export const field = (kind: PlanKind, k: keyof Premium) => (kind === "mama" ? FIELD[k] : k);
/** The dates of one plan, so every rule below works for both. */
export const planOf = (u: (Premium & Mama) | null | undefined, kind: PlanKind): Premium =>
  Object.fromEntries((Object.keys(FIELD) as (keyof Premium)[]).map((k) => [k, u?.[field(kind, k)]]));
export const isMama = (u: (Premium & Mama) | null | undefined, now = new Date()) => isPremium(planOf(u, "mama"), now);
/** Any plan that opens Premium. */
export const hasAny = (u: (Premium & Mama) | null | undefined, now = new Date()) => isPremium(u, now) || isMama(u, now);

export const isPremium = (u: Premium | null | undefined, now = new Date()) => !!u?.premiumSince && (!u.premiumUntil || new Date(u.premiumUntil) > now);

/** The free week is for accounts that never had Premium. */
export const canTry = (u: Premium | null | undefined) => !u?.premiumSince && !u?.trialSince;
/** The free week and the Premium it opened start at the same moment. A paid plan has its own start. */
export const onTrial = (u: Premium | null | undefined, now = new Date()) => isPremium(u, now) && !!u?.trialSince && +new Date(u.trialSince) === +new Date(u.premiumSince!);
export const startTrial = (now = new Date()) => ({ premiumSince: now, trialSince: now, premiumUntil: endOfDay(addDays(adminDay(now), TRIAL_DAYS)) });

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

export type PlanInfo = { active: boolean; since?: string; until?: string; /** Days after today. */ left?: number; /** The day she asked for Premium. */ asked?: string; /** The free week is running. */ trial: boolean };
export function planInfo(u: Premium, now = new Date()): PlanInfo {
  const active = isPremium(u, now), day = (v: When) => (v ? adminDay(new Date(v)) : undefined), until = day(u.premiumUntil);
  return { active, since: day(u.premiumSince), until, left: active && until ? diffDays(adminDay(now), until) : undefined, asked: day(u.premiumRequestedAt), trial: onTrial(u, now) };
}
