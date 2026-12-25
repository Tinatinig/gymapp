import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { sendNotification, WebPushError } from "web-push";
import { pushCol, type PushDoc } from "./db";
import { isDate } from "./dates";
import { APP_NAME, isLang } from "./i18n";
import type { ReminderSettings } from "./reminders";
import type { Lang } from "./types";

const sha = (s: string) => createHash("sha256").update(s).digest();
export const safeEqual = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));
export const idOf = (endpoint: string) => sha(endpoint).toString("hex");

/** The server posts to this address, so accept only the real browser push services. */
const HOSTS = ["fcm.googleapis.com", "updates.push.services.mozilla.com", "web.push.apple.com"];
export function validEndpoint(v: unknown): v is string {
  if (typeof v !== "string" || v.length > 1000) return false;
  try {
    const u = new URL(v);
    return u.protocol === "https:" && !u.port && (HOSTS.includes(u.hostname) || /\.(push\.apple|notify\.windows)\.com$/.test(u.hostname));
  } catch { return false; }
}
const time = (v: unknown): v is string => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const validTz = (v: unknown): v is string => { try { new Intl.DateTimeFormat("en", { timeZone: String(v) }); return typeof v === "string"; } catch { return false; } };

/** Returns a clean copy with only known fields, or null when anything is off. */
export function parseSubscriber(b: unknown): Pick<PushDoc, "subscription" | "lang" | "tz" | "settings" | "nextPeriod"> | null {
  const x = b as { subscription?: PushDoc["subscription"]; lang?: string; tz?: string; settings?: ReminderSettings; nextPeriod?: string | null } | null;
  const k = x?.subscription?.keys, s = x?.settings;
  if (!x || !validEndpoint(x.subscription?.endpoint) || typeof k?.p256dh !== "string" || typeof k.auth !== "string" || k.p256dh.length > 200 || k.auth.length > 100) return null;
  if (!isLang(String(x.lang)) || !validTz(x.tz) || !(x.nextPeriod === null || isDate(x.nextPeriod))) return null;
  if (!s || !time(s.gym?.time) || !time(s.quiet?.from) || !time(s.quiet?.to) || !(s.water?.every >= 60 && s.water.every <= 720)) return null;
  if (!Array.isArray(s.gym.days) || !s.gym.days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)) return null;
  return {
    subscription: { endpoint: x.subscription!.endpoint, keys: { p256dh: k.p256dh, auth: k.auth } }, lang: x.lang as Lang, tz: x.tz!, nextPeriod: x.nextPeriod!,
    settings: { water: { on: !!s.water.on, every: s.water.every }, gym: { on: !!s.gym.on, days: [...new Set(s.gym.days)], time: s.gym.time }, period: { on: !!s.period?.on }, quiet: { from: s.quiet.from, to: s.quiet.to } },
  };
}

/** Sends one notification. Subscriptions the browser has dropped are deleted. */
export async function push(doc: Pick<PushDoc, "_id" | "subscription">, msg: { body: string; path: string; tag: string }) {
  const { NEXT_PUBLIC_VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey, VAPID_SUBJECT: subject } = process.env;
  if (!publicKey || !privateKey || !subject) throw new Error("VAPID settings are missing. See .env.example.");
  try {
    await sendNotification(doc.subscription, JSON.stringify({ title: APP_NAME, ...msg }), { vapidDetails: { subject, publicKey, privateKey }, TTL: 3600, timeout: 10_000 });
    return true;
  } catch (e) {
    if (e instanceof WebPushError && (e.statusCode === 404 || e.statusCode === 410)) await (await pushCol()).deleteOne({ _id: doc._id });
    else console.error("push failed", e instanceof WebPushError ? e.statusCode : e);
    return false;
  }
}
