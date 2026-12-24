import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { cycleHistory, cycleInfo, cycleLength, periods, phaseOf } from "../src/lib/cycle.ts";
import { addDays, isDate, localParts } from "../src/lib/dates.ts";
import { calories, suitable, weeklyPlan, type Profile } from "../src/lib/plan.ts";
import { defaultReminders, dueReminders, inQuietHours, type Subscriber } from "../src/lib/reminders.ts";
import { workouts } from "../src/content/workouts.ts";
import { TYPES } from "../src/lib/types.ts";
import { CLIPS, FOOD } from "../src/lib/media.ts";
import { framesOf, moves } from "../src/lib/moves.ts";

const run = (start: string, n: number) => Array.from({ length: n }, (_, i) => addDays(start, i));
const fb = { cycleLength: 28, periodLength: 5 };

test("groups days into periods, tolerating a short gap", () => {
  assert.deepEqual(periods(["2026-01-01", "2026-01-02", "2026-01-04", "2026-01-29"]), [
    { start: "2026-01-01", end: "2026-01-04" }, { start: "2026-01-29", end: "2026-01-29" }]);
});
test("learns cycle length and ignores implausible gaps", () => {
  assert.equal(cycleLength(["2026-01-01"], 28), 28);
  assert.equal(cycleLength(["2026-01-01", "2026-01-31", "2026-03-02"], 28), 30);
  assert.equal(cycleLength(["2026-01-01", "2026-06-01"], 28), 28);
});
test("predicts the next period and reports lateness", () => {
  const days = run("2026-01-01", 5);
  const a = cycleInfo(days, fb, "2026-01-27")!;
  assert.deepEqual([a.day, a.next, a.daysToNext, a.late, a.phase], [27, "2026-01-29", 2, 0, "luteal"]);
  assert.equal(cycleInfo(days, fb, "2026-02-01")!.late, 3);
  assert.equal(cycleInfo([], fb, "2026-02-01"), null);
  assert.equal(cycleInfo(["2026-03-01"], fb, "2026-02-01"), null);
});
test("phases cover a cycle in order, also for short cycles", () => {
  for (const len of [21, 28, 40]) {
    const seen = [...new Set(Array.from({ length: len }, (_, i) => phaseOf(i + 1, len, 5)))];
    assert.deepEqual(seen.filter((p) => p !== "follicular"), ["menstrual", "ovulatory", "luteal"]);
  }
});
test("dates are validated and localised", () => {
  assert.equal(isDate("2026-02-30"), false);
  assert.equal(isDate("2026-02-28"), true);
  assert.deepEqual(localParts(new Date("2026-01-01T21:30:00Z"), "Asia/Tbilisi"), { date: "2026-01-02", minutes: 90 });
});

const sub = (o: Partial<Subscriber> = {}): Subscriber => ({ tz: "Asia/Tbilisi", settings: structuredClone(defaultReminders), nextPeriod: null, sent: {}, ...o });
const at = (s: string) => new Date(s + ":00+04:00");
const kinds = (s: Subscriber, d: Date) => dueReminders(s, d).map((r) => r.kind);

test("quiet hours can cross midnight", () => {
  const q = { from: "22:00", to: "08:00" };
  assert.deepEqual([1380, 60, 480, 720].map((m) => inQuietHours(m, q)), [true, true, false, false]);
});
test("water follows the interval and pauses at night", () => {
  const last = at("2026-01-06T10:00").getTime();
  assert.deepEqual(kinds(sub({ sent: { water: last } }), at("2026-01-06T11:00")), []);
  assert.deepEqual(kinds(sub({ sent: { water: last } }), at("2026-01-06T12:00")), ["water"]);
  assert.deepEqual(kinds(sub(), at("2026-01-06T23:00")), []);
});
test("gym fires once, on chosen days, near the chosen time", () => {
  const s = sub({ sent: { water: at("2026-01-05T18:00").getTime() } }); // Monday
  assert.deepEqual(kinds(s, at("2026-01-05T17:59")), []);
  assert.deepEqual(kinds(s, at("2026-01-05T18:10")), ["gym"]);
  assert.deepEqual(kinds({ ...s, sent: { ...s.sent, gym: "2026-01-05" } }, at("2026-01-05T18:15")), []);
  assert.deepEqual(kinds(s, at("2026-01-05T19:01")), []);
  assert.deepEqual(kinds(sub({ sent: { water: at("2026-01-06T18:00").getTime() } }), at("2026-01-06T18:10")), []);
});
test("period reminder comes two days before and on the day, once each", () => {
  const water = at("2026-01-06T12:00").getTime();
  const s = sub({ nextPeriod: "2026-01-08", sent: { water } });
  const [r] = dueReminders(s, at("2026-01-06T12:05"));
  assert.deepEqual([r.kind, r.daysLeft, r.mark], ["period", 2, "2026-01-08:2"]);
  assert.deepEqual(kinds({ ...s, sent: { water, period: "2026-01-08:2" } }, at("2026-01-06T12:10")), []);
});

const profile: Profile = { goal: "lose", level: "beginner", days: 4, equipment: [], age: 28, height: 165, weight: 65, cycleLength: 28, periodLength: 5, maternity: "none", diet: "any", allergies: [] };
test("weekly plan respects equipment, level and maternity", () => {
  const plan = weeklyPlan(profile, workouts);
  assert.equal(plan.length, 4);
  assert.ok(plan.every(({ workout: w }) => w.level === "beginner" && !w.equipment.includes("dumbbells")));
  assert.equal(new Set(plan.map((p) => p.workout._id)).size, 4);
  assert.ok(weeklyPlan({ ...profile, maternity: "pregnant" }, workouts).every((p) => p.workout.type === "prenatal"));
  assert.ok(suitable({ ...profile, level: "advanced", equipment: ["dumbbells", "bench"] }, workouts).every((w) => !["prenatal", "postnatal"].includes(w.type)));
});
test("no calorie target for minors or in pregnancy, no deficit when underweight", () => {
  assert.equal(calories({ ...profile, age: 16 }), null);
  assert.equal(calories({ ...profile, maternity: "pregnant" }), null);
  const thin = { ...profile, weight: 45 };
  assert.equal(calories(thin), calories({ ...thin, goal: "maintain" }));
  assert.ok(calories(profile)! < calories({ ...profile, goal: "maintain" })!);
});

import { SCHEMA, clean } from "../src/lib/schema.ts";
import { mondayOf, weekStreak, nextMilestone, weeklyTotals } from "../src/lib/stats.ts";
import { exercises } from "../src/content/exercises.ts";
import { mealPlans, recipes } from "../src/content/meals.ts";
import { programs } from "../src/content/workouts.ts";

test("streak counts weeks and survives a week that has just begun", () => {
  assert.equal(mondayOf("2026-01-11"), "2026-01-05");
  assert.equal(weekStreak(["2026-01-01", "2026-01-06"], "2026-01-07"), 2);
  assert.equal(weekStreak(["2026-01-06"], "2026-01-12"), 1);
  assert.equal(weekStreak(["2026-01-06"], "2026-01-20"), 0);
});
test("all starter content passes the admin form's own validation", () => {
  const ids = (l: { _id: string }[]) => new Set(l.map((x) => x._id));
  const refs = { exercises: ids(exercises), workouts: ids(workouts), recipes: ids(recipes) };
  for (const [name, docs] of Object.entries({ exercises, workouts, programs, recipes, mealPlans }))
    for (const d of docs) assert.deepEqual(clean(SCHEMA[name as "recipes"].fields, d, refs).errors, [], d._id);
});
test("admin validation rejects bad input", () => {
  const { errors } = clean(SCHEMA.exercises.fields, { name: { en: "A" }, level: "x", images: ["javascript:alert(1)", "//evil.com/a"] }, {});
  assert.equal(errors.length, 4);
});

import { emptyState, mergeStates, parseState, toSaved, type SavedState } from "../src/lib/state.ts";
const base = toSaved(emptyState);
const lift = { date: "2026-01-05", exercise: "Goblet_Squat", name: { en: "a", ka: "b" }, kg: 10, reps: 10 };
const log = (id: string) => ({ id, date: "2026-01-05", workoutId: "w", title: { en: "a", ka: "b" }, type: "yoga" as const, minutes: 10 });

test("saved data survives a round trip and junk is dropped", () => {
  const full: SavedState = { ...base, profile, periodDays: ["2026-01-01"], logs: [log("1")], water: { "2026-01-01": 3 }, body: [{ date: "2026-01-01", kg: 60, waist: 70 }], lifts: [lift, lift], program: { id: "p", title: { en: "a", ka: "b" }, week: ["w"], weeks: 4, done: 1 } };
  assert.deepEqual(parseState(JSON.parse(JSON.stringify(full))), full);
  for (const junk of [null, 5, [], { logs: "x", water: [], profile: { goal: "x" }, periodDays: [{ $gt: 1 }, "2026-02-30"], body: [null, { date: "2026-01-01", kg: "60" }], extra: 1 }])
    assert.deepEqual(parseState(junk), base);
});
test("merging two devices loses nothing and keeps repeated sets", () => {
  const a: SavedState = { ...base, profile, logs: [log("1")], water: { "2026-01-01": 3 }, lifts: [lift, lift], periodDays: ["2026-01-02"], body: [{ date: "2026-01-01", kg: 60 }] };
  const b: SavedState = { ...base, profile: { ...profile, age: 40 }, logs: [log("1"), log("2")], water: { "2026-01-01": 5 }, lifts: [lift, lift, lift], periodDays: ["2026-01-01"], body: [{ date: "2026-01-01", kg: 99 }] };
  const m = mergeStates(a, b);
  assert.deepEqual([m.logs.length, m.water["2026-01-01"], m.lifts.length, m.periodDays.length, m.body[0].kg, m.profile!.age], [2, 5, 3, 2, 60, 28]);
  assert.deepEqual(mergeStates(a, a), a);
  assert.equal(mergeStates(base, { ...b, waterGoal: 10 }).waterGoal, 10);
});
test("every exercise has a drawn animation with valid numbers", () => {
  for (const e of exercises) {
    assert.ok(moves[e._id], e._id);
    // Blending only works between limbs described the same way.
    for (const k of ["a", "A", "l", "L"] as const) {
      const limbs = moves[e._id].poses.map((p) => p[k] ?? p[k === "A" ? "a" : "l"]);
      assert.ok(limbs.every((w) => w && w.length === limbs[0]!.length && w[2] === limbs[0]![2]), `${e._id} ${k}`);
    }
    const { frames, times } = framesOf(moves[e._id]);
    assert.equal(frames.length, times.length);
    assert.ok(times.every((t, i) => !i || t > times[i - 1]), e._id);
    assert.ok(!JSON.stringify(frames).includes("NaN"), e._id);
  }
});
test("every listed video and photo has its files, and a known exercise or recipe", () => {
  const file = (p: string) => assert.ok(existsSync(new URL(`../public/media/${p}`, import.meta.url)), p);
  for (const id of CLIPS) { assert.ok(moves[id], id); file(`moves/${id}.mp4`); file(`moves/${id}.jpg`); }
  for (const id of FOOD) { assert.ok(recipes.some((r) => r._id === id), id); file(`food/${id}.jpg`); }
  for (const name of [...TYPES, "welcome"]) file(`cover/${name}.jpg`);
});
test("every workout shows a real video for each exercise", () => {
  for (const w of workouts) for (const i of w.items) assert.ok(CLIPS.has(i.exercise), `${w._id}: ${i.exercise}`);
});
test("cycle history keeps finished cycles only", () => {
  assert.deepEqual(cycleHistory([...run("2026-01-01", 5), ...run("2026-01-29", 4), ...run("2026-02-27", 5)]), [
    { start: "2026-01-01", length: 28, period: 5 }, { start: "2026-01-29", length: 29, period: 4 }]);
  assert.deepEqual(cycleHistory(run("2026-01-01", 5)), []);
});
test("weekly totals and milestones", () => {
  const weeks = weeklyTotals([{ date: "2026-12-14", minutes: 20 }, { date: "2026-12-20", minutes: 10 }, { date: "2026-12-21", minutes: 5 }, { date: "2026-11-01", minutes: 99 }], "2026-12-24", 3);
  assert.deepEqual(weeks, [{ monday: "2026-12-07", count: 0, minutes: 0 }, { monday: "2026-12-14", count: 2, minutes: 30 }, { monday: "2026-12-21", count: 1, minutes: 5 }]);
  assert.deepEqual([0, 1, 7, 100, 149, 150].map(nextMilestone), [1, 5, 10, 150, 150, 200]);
});
test("daily notes survive a round trip and drop unknown values", () => {
  const s = parseState({ checkIns: { "2026-12-01": { flow: "heavy", mood: "bad", symptoms: ["cramps", "x"] }, "2026-12-02": { mood: "nope" }, nope: { mood: "calm" } } });
  assert.deepEqual(s.checkIns, { "2026-12-01": { flow: "heavy", symptoms: ["cramps"] } });
  assert.deepEqual(parseState(JSON.parse(JSON.stringify(s))).checkIns, s.checkIns);
  assert.deepEqual(mergeStates(s, parseState({ checkIns: { "2026-12-01": { mood: "sad" }, "2026-12-03": { mood: "calm" } } })).checkIns, { "2026-12-01": { flow: "heavy", symptoms: ["cramps"] }, "2026-12-03": { mood: "calm", symptoms: [] } });
});
