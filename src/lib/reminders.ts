import { diffDays, localParts } from "./dates.ts";
import type { Lang } from "./types.ts";

export type ReminderSettings = {
  water: { on: boolean; every: number };
  gym: { on: boolean; days: number[]; time: string };
  period: { on: boolean };
  quiet: { from: string; to: string };
};
export type Kind = "water" | "gym" | "period";
export type Subscriber = {
  tz: string; settings: ReminderSettings; nextPeriod: string | null;
  sent: { water?: number; gym?: string; period?: string };
};

export const defaultReminders: ReminderSettings = {
  water: { on: true, every: 120 },
  gym: { on: true, days: [1, 3, 5], time: "18:00" },
  period: { on: true },
  quiet: { from: "22:00", to: "08:00" },
};

const mins = (hhmm: string) => +hhmm.slice(0, 2) * 60 + +hhmm.slice(3, 5);
export function inQuietHours(now: number, { from, to }: ReminderSettings["quiet"]) {
  const a = mins(from), b = mins(to);
  return a === b ? false : a < b ? now >= a && now < b : now >= a || now < b;
}

/** How late a gym reminder may still go out if the scheduler was delayed. */
const GYM_WINDOW = 60;

/** Reminders due now, each with the marker to store so it is not sent twice. */
export function dueReminders(s: Subscriber, now: Date): { kind: Kind; mark: string | number; daysLeft?: number }[] {
  const { date, minutes } = localParts(now, s.tz);
  const { water, gym, period, quiet } = s.settings;
  const out: ReturnType<typeof dueReminders> = [];

  if (gym.on && gym.days.includes(new Date(date + "T00:00:00Z").getUTCDay())) {
    const late = minutes - mins(gym.time);
    if (late >= 0 && late < GYM_WINDOW && s.sent.gym !== date) out.push({ kind: "gym", mark: date });
  }
  if (inQuietHours(minutes, quiet)) return out;

  // One minute of slack so a scheduler that fires slightly early does not skip a turn.
  if (water.on && now.getTime() - (s.sent.water ?? 0) >= (water.every - 1) * 60_000) out.push({ kind: "water", mark: now.getTime() });
  if (period.on && s.nextPeriod) {
    const daysLeft = diffDays(date, s.nextPeriod);
    const mark = `${s.nextPeriod}:${daysLeft}`;
    if ((daysLeft === 2 || daysLeft === 0) && s.sent.period !== mark) out.push({ kind: "period", mark, daysLeft });
  }
  return out;
}

export function message(kind: Kind, lang: Lang, daysLeft?: number) {
  const say = (en: string, ka: string, es: string) => ({ en, ka, es })[lang];
  if (kind === "water") return { body: say("Time for a glass of water.", "დროა, ჭიქა წყალი დალიოთ.", "Es hora de beber un vaso de agua."), path: `/${lang}` };
  if (kind === "gym") return { body: say("Today is a workout day. Ready to move?", "დღეს ვარჯიშის დღეა. მზად ხართ?", "Hoy toca entrenar. ¿Lista para moverte?"), path: `/${lang}/workouts` };
  return {
    path: `/${lang}/cycle`,
    body: daysLeft ? say(`Your period may start in ${daysLeft} days.`, `მენსტრუაცია შესაძლოა ${daysLeft} დღეში დაიწყოს.`, `Tu regla puede empezar en ${daysLeft} días.`)
      : say("Your period may start today.", "მენსტრუაცია შესაძლოა დღეს დაიწყოს.", "Tu regla puede empezar hoy."),
  };
}
