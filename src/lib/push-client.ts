"use client";
import { cycleInfo } from "./cycle";
import { today } from "./dates";
import type { State } from "./store";
import type { Lang } from "./types";

export type PushProblem = "pushDenied" | "pushUnsupported" | "pushIos" | "pushFailed";

export function pushProblem(): PushProblem | null {
  if ("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)
    return Notification.permission === "denied" ? "pushDenied" : null;
  return /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "pushIos" : "pushUnsupported";
}

const keyBytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const current = async () => (await navigator.serviceWorker?.getRegistration("/"))?.pushManager.getSubscription() ?? null;

async function send(method: "POST" | "DELETE", body: unknown) {
  const r = await fetch("/api/push", { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`push ${method} ${r.status}`);
}

export async function enablePush(): Promise<PushProblem | null> {
  const problem = pushProblem();
  if (problem) return problem;
  if ((await Notification.requestPermission()) !== "granted") return "pushDenied";
  try {
    await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
    const reg = await navigator.serviceWorker.ready;
    await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!) });
    return null;
  } catch (e) {
    console.error(e);
    return "pushFailed";
  }
}

/** Sends only what the scheduler needs: times, time zone and the next expected period date. */
export async function syncPush(s: State, lang: Lang, test = false) {
  const sub = await current();
  if (!sub) throw new Error("no push subscription");
  const info = s.profile?.maternity === "pregnant" ? null
    : cycleInfo(s.periodDays, s.profile ?? { cycleLength: 28, periodLength: 5 }, today());
  await send("POST", {
    subscription: sub.toJSON(), lang, tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    settings: s.reminders, nextPeriod: s.reminders.period.on ? info?.next ?? null : null, test,
  });
  window.dispatchEvent(new Event("push-synced"));
}

export async function disablePush() {
  const sub = await current();
  if (!sub) return;
  await send("DELETE", { endpoint: sub.endpoint });
  await sub.unsubscribe();
}
