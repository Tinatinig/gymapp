import { findChallenge, TASKS, type ActiveChallenge } from "./challenges.ts";
import { isDate } from "./dates.ts";
import { MONTHS, type Profile } from "./plan.ts";
import { defaultReminders, type ReminderSettings } from "./reminders.ts";
import { ALLERGENS, DIETS, EQUIPMENT, LEVELS, TYPES, type L, type WorkoutType } from "./types.ts";

export type Log = { id: string; date: string; workoutId: string; title: L; type: WorkoutType; minutes: number };
export type BodyEntry = { date: string; kg: number; waist?: number; hips?: number };
export type Lift = { date: string; exercise: string; name: L; kg: number; reps: number };
export type ActiveProgram = { id: string; title: L; week: string[]; weeks: number; done: number };
export const FLOWS = ["light", "medium", "heavy"] as const;
export const MOODS = ["happy", "calm", "tired", "sad", "irritable"] as const;
export const SYMPTOMS = ["cramps", "headache", "bloating", "backache", "breasts", "acne", "cravings"] as const;
/** How she felt on one day. */
export type CheckIn = { flow?: (typeof FLOWS)[number]; mood?: (typeof MOODS)[number]; symptoms: (typeof SYMPTOMS)[number][] };
export type State = {
  profile: Profile | null; periodDays: string[]; checkIns: Record<string, CheckIn>; logs: Log[]; water: Record<string, number>; waterGoal: number;
  body: BodyEntry[]; lifts: Lift[]; reminders: ReminderSettings; push: boolean; program: ActiveProgram | null; challenges: ActiveChallenge[];
};
/** What an account stores. `push` belongs to one device, so it is never shared. */
export type SavedState = Omit<State, "push">;

export const emptyState: State = {
  profile: null, periodDays: [], checkIns: {}, logs: [], water: {}, waterGoal: 8, body: [], lifts: [],
  reminders: defaultReminders, push: false, program: null, challenges: [],
};
export function toSaved(s: State): SavedState {
  const saved: Partial<State> = { ...s };
  delete saved.push;
  return saved as SavedState;
}
export const hasData = (s: State) =>
  !!(s.profile || s.program || s.challenges.length || s.periodDays.length || s.logs.length || s.body.length || s.lifts.length || Object.keys(s.water).length || Object.keys(s.checkIns).length);

type Rec = Record<string, unknown>;
const rec = (v: unknown): Rec => (v && typeof v === "object" && !Array.isArray(v) ? (v as Rec) : {});
const num = (v: unknown, lo: number, hi: number): v is number => typeof v === "number" && v >= lo && v <= hi;
const str = (v: unknown, max = 200): v is string => typeof v === "string" && v.length > 0 && v.length <= max;
/** Records saved before Spanish was added have no `es`. */
const text = (v: unknown): L | null => { const x = rec(v); return str(x.en) && str(x.ka) ? { en: x.en, ka: x.ka, es: str(x.es) ? x.es : x.en } : null; };
const time = (v: unknown): v is string => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const oneOf = <V,>(v: unknown, options: readonly V[]): v is V => options.includes(v as V);
/** Keeps valid entries only, so one bad row never costs the rest. */
const rows = <V,>(v: unknown, max: number, parse: (r: Rec) => V | null): V[] =>
  Array.isArray(v) ? v.slice(-max).map((r) => parse(rec(r))).filter((r) => r !== null) : [];

export function parseProfile(v: unknown): Profile | null {
  const p = rec(v);
  const ok = oneOf(p.goal, ["lose", "maintain", "gain", "flexibility"]) && oneOf(p.level, LEVELS) && num(p.days, 2, 6) &&
    num(p.age, 13, 120) && num(p.height, 100, 250) && num(p.weight, 20, 400) && num(p.cycleLength, 15, 90) && num(p.periodLength, 1, 15) &&
    oneOf(p.maternity, ["none", "pregnant", "postpartum"]) && oneOf(p.diet, DIETS);
  if (!ok) return null;
  const change = rec(p.change);
  const list = (x: unknown, options: string[]) => (Array.isArray(x) ? options.filter((o) => x.includes(o)) : []);
  return {
    goal: p.goal, level: p.level, days: p.days, age: p.age, height: p.height, weight: p.weight, cycleLength: p.cycleLength,
    periodLength: p.periodLength, maternity: p.maternity, diet: p.diet, equipment: list(p.equipment, EQUIPMENT), allergies: list(p.allergies, ALLERGENS),
    ...(p.maternity !== "none" && isDate(p.motherDate) && { motherDate: p.motherDate }),
    ...(num(change.kg, -50, 50) && oneOf(change.months, MONTHS) && { change: { kg: change.kg, months: change.months } }),
  } as Profile;
}

function parseCheckIn(v: unknown): CheckIn | null {
  const c = rec(v), symptoms = Array.isArray(c.symptoms) ? SYMPTOMS.filter((x) => (c.symptoms as unknown[]).includes(x)) : [];
  const out: CheckIn = { ...(oneOf(c.flow, FLOWS) && { flow: c.flow }), ...(oneOf(c.mood, MOODS) && { mood: c.mood }), symptoms };
  return out.flow || out.mood || symptoms.length ? out : null;
}

function parseReminders(v: unknown): ReminderSettings {
  const r = rec(v), w = rec(r.water), g = rec(r.gym), q = rec(r.quiet), d = defaultReminders;
  return {
    water: { on: w.on !== false, every: num(w.every, 60, 720) ? w.every : d.water.every },
    gym: { on: g.on !== false, days: Array.isArray(g.days) ? [0, 1, 2, 3, 4, 5, 6].filter((x) => (g.days as unknown[]).includes(x)) : d.gym.days, time: time(g.time) ? g.time : d.gym.time },
    period: { on: rec(r.period).on !== false },
    quiet: { from: time(q.from) ? q.from : d.quiet.from, to: time(q.to) ? q.to : d.quiet.to },
  };
}

/** Turns anything into a valid state. Used for data from the network and from the browser. */
export function parseState(input: unknown): SavedState {
  const s = rec(input), p = rec(s.program), title = text(p.title);
  return {
    profile: parseProfile(s.profile),
    periodDays: Array.isArray(s.periodDays) ? [...new Set(s.periodDays.filter(isDate))].sort().slice(-3000) : [],
    checkIns: Object.fromEntries(Object.entries(rec(s.checkIns)).filter(([d]) => isDate(d)).sort(([a], [b]) => a.localeCompare(b)).slice(-3000).flatMap(([d, v]) => { const c = parseCheckIn(v); return c ? [[d, c]] : []; })),
    logs: rows(s.logs, 5000, (r) => { const t = text(r.title); return str(r.id) && isDate(r.date) && str(r.workoutId) && t && oneOf(r.type, TYPES) && num(r.minutes, 0, 1000) ? { id: r.id, date: r.date, workoutId: r.workoutId, title: t, type: r.type, minutes: r.minutes } : null; }),
    water: Object.fromEntries(Object.entries(rec(s.water)).filter((e): e is [string, number] => isDate(e[0]) && num(e[1], 0, 30)).slice(-2000)),
    waterGoal: num(s.waterGoal, 1, 30) ? s.waterGoal : 8,
    body: rows(s.body, 3000, (r) => isDate(r.date) && num(r.kg, 20, 400) ? { date: r.date, kg: r.kg, ...(num(r.waist, 20, 300) && { waist: r.waist }), ...(num(r.hips, 20, 300) && { hips: r.hips }) } : null),
    lifts: rows(s.lifts, 10000, (r) => { const n = text(r.name); return isDate(r.date) && str(r.exercise) && n && num(r.kg, 0, 500) && num(r.reps, 0, 1000) ? { date: r.date, exercise: r.exercise, name: n, kg: r.kg, reps: r.reps } : null; }),
    reminders: parseReminders(s.reminders),
    program: str(p.id) && title && Array.isArray(p.week) && p.week.length > 0 && p.week.length <= 14 && p.week.every((w) => str(w)) && num(p.weeks, 1, 52) && num(p.done, 0, 1000)
      ? { id: p.id, title, week: p.week as string[], weeks: p.weeks, done: p.done } : null,
    challenges: rows(s.challenges, 20, (r) => { const k = rec(r.ticks), done = Array.isArray(k.done) ? k.done : []; return str(r.id) && findChallenge(r.id) ? { id: r.id, days: Array.isArray(r.days) ? [...new Set(r.days.filter(isDate))].sort().slice(-100) : [], ticks: { date: isDate(k.date) ? k.date : "", done: TASKS.filter((x) => done.includes(x)) } } : null; }),
  };
}

/** Combines two versions without losing records. Where only one value can win, `a` does. */
export function mergeStates(a: SavedState, b: SavedState): SavedState {
  // Two equal sets on one day are real, so count copies instead of removing duplicates.
  const spare = a.lifts.map((l) => JSON.stringify(l));
  const extra = b.lifts.filter((l) => { const i = spare.indexOf(JSON.stringify(l)); if (i < 0) return true; spare.splice(i, 1); return false; });
  // shortcut: the larger amount wins, so water lowered on one device returns if another device saved first. Track edited days if that matters.
  const water = { ...b.water };
  for (const [d, n] of Object.entries(a.water)) water[d] = Math.max(n, water[d] ?? 0);
  const byDate = (x: { date: string }, y: { date: string }) => x.date.localeCompare(y.date);
  return {
    profile: a.profile ?? b.profile, program: a.program ?? b.program,
    challenges: [...a.challenges.map((x) => {
      const y = b.challenges.find((c) => c.id === x.id);
      if (!y) return x;
      const [last, other] = x.ticks.date >= y.ticks.date ? [x.ticks, y.ticks] : [y.ticks, x.ticks];
      return { ...x, days: [...new Set([...x.days, ...y.days])].sort(), ticks: last.date === other.date ? { date: last.date, done: [...new Set([...last.done, ...other.done])] } : last };
    }), ...b.challenges.filter((y) => !a.challenges.some((x) => x.id === y.id))],
    // Defaults are not a choice she made, so a side without a profile does not decide settings.
    ...(a.profile || !b.profile ? { reminders: a.reminders, waterGoal: a.waterGoal } : { reminders: b.reminders, waterGoal: b.waterGoal }),
    periodDays: [...new Set([...a.periodDays, ...b.periodDays])].sort(), checkIns: { ...b.checkIns, ...a.checkIns }, water,
    logs: [...a.logs, ...b.logs.filter((l) => !a.logs.some((x) => x.id === l.id))].sort(byDate),
    body: [...a.body, ...b.body.filter((l) => !a.body.some((x) => x.date === l.date))].sort(byDate),
    lifts: [...a.lifts, ...extra].sort(byDate),
  };
}
