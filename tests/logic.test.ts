import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { cycleHistory, cycleInfo, cycleLength, periods, phaseOf } from "../src/lib/cycle.ts";
import { isPhotoId, sign } from "../src/lib/cloudinary.ts";
import { isPhotoFile } from "../src/lib/photo-file.ts";
import { adminRole } from "../src/lib/admin-access.ts";
import { isMother, motherWeek, STAGES, stageOf } from "../src/lib/mama.ts";
import { addMonths, canTry, endOfDay, field, hasAny, isMama, isPremium, onTrial, planInfo, planOf, startTrial, validUntil } from "../src/lib/premium.ts";
import { themeScript } from "../src/lib/theme.ts";
import { deviceOf, signupInfo } from "../src/lib/signup.ts";
import { addDays, isDate, localParts } from "../src/lib/dates.ts";
import { calories, suitable, weeklyPlan, type Profile } from "../src/lib/plan.ts";
import { defaultReminders, dueReminders, inQuietHours, type Subscriber } from "../src/lib/reminders.ts";
import { workouts } from "../src/content/workouts.ts";
import { TYPES } from "../src/lib/types.ts";
import { CLIPS, FOOD, photoOf, photoOfWorkout } from "../src/lib/media.ts";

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
test("gym machines enter the plan only of women who have them", () => {
  const gym = { ...profile, equipment: ["machines"] };
  for (const goal of ["lose", "maintain", "gain"] as const) {
    assert.ok(weeklyPlan({ ...gym, goal }, workouts).some((p) => p.workout.type === "machines"), goal);
    assert.ok(weeklyPlan({ ...profile, goal, equipment: ["dumbbells", "bench"] }, workouts).every((p) => !p.workout.equipment.some((e) => ["machines", "treadmill", "stairmaster"].includes(e))), goal);
  }
});
test("no calorie target for minors or in pregnancy, no deficit when underweight", () => {
  assert.equal(calories({ ...profile, age: 16 }), null);
  assert.equal(calories({ ...profile, maternity: "pregnant" }), null);
  const thin = { ...profile, weight: 45 };
  assert.equal(calories(thin), calories({ ...thin, goal: "maintain" }));
  assert.ok(calories(profile)! < calories({ ...profile, goal: "maintain" })!);
});

import { SCHEMA, clean } from "../src/lib/schema.ts";
import { averageMl, bestPerDay, mondayOf, toMl, weekStreak, nextMilestone, weeklyTotals } from "../src/lib/stats.ts";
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
test("every gym machine has a setup in three languages, and the admin form may leave it out but not half filled", () => {
  for (const e of exercises) {
    assert.equal(!!e.setup, e.equipment.some((x) => ["machines", "treadmill", "stairmaster"].includes(x)), e._id);
    if (e.setup) { assert.ok(e.setup.en.length >= 3, e._id); assert.deepEqual([e.setup.ka.length, e.setup.es.length], [e.setup.en.length, e.setup.en.length], e._id); }
  }
  const save = (setup: unknown) => clean(SCHEMA.exercises.fields, { ...exercises[0], setup }, {});
  assert.deepEqual([save({ en: [""], ka: [], es: [] }).errors, "setup" in save({ en: [""], ka: [], es: [] }).value], [[], false]);
  assert.equal(save({ en: ["a"], ka: ["b"], es: [] }).errors.length, 1);
});
test("admin validation rejects bad input", () => {
  const { errors } = clean(SCHEMA.exercises.fields, { name: { en: "A" }, level: "x", images: ["javascript:alert(1)", "//evil.com/a"] }, {});
  assert.equal(errors.length, 4);
});

import { emptyState, mergeStates, parseState, toSaved, type SavedState } from "../src/lib/state.ts";
const base = toSaved(emptyState);
const lift = { date: "2026-01-05", exercise: "Goblet_Squat", name: { en: "a", ka: "b", es: "c" }, kg: 10, reps: 10 };
const log = (id: string) => ({ id, date: "2026-01-05", workoutId: "w", title: { en: "a", ka: "b", es: "c" }, type: "yoga" as const, minutes: 10 });

test("saved data survives a round trip and junk is dropped", () => {
  const full: SavedState = { ...base, profile, periodDays: ["2026-01-01"], challenges: [{ id: "strong-28", days: ["2026-01-01"], ticks: { date: "2026-01-02", done: ["water"] } }], logs: [log("1")], water: { "2026-01-01": 3 }, body: [{ date: "2026-01-01", kg: 60, waist: 70 }], lifts: [lift, lift], program: { id: "p", title: { en: "a", ka: "b", es: "c" }, week: ["w"], weeks: 4, done: 1 } };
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
test("every exercise has a clip, and every listed clip and photo has its files", () => {
  const file = (p: string) => assert.ok(existsSync(new URL(`../public/media/${p}`, import.meta.url)), p);
  assert.deepEqual([...CLIPS].sort(), exercises.map((e) => e._id).sort());
  for (const id of CLIPS) { file(`moves/${id}.mp4`); file(`moves/${id}.jpg`); }
  for (const id of FOOD.keys()) { assert.ok(recipes.some((r) => r._id === id), id); file(`food/${id}.jpg`); }
  for (const name of TYPES.filter((x) => x !== "machines")) file(`cover/${name}.jpg`);
  for (const name of ["hero", "hero-woman"]) file(`cover/${name}.webp`);
});
test("every workout shows a clip for each exercise", () => {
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

import { es, withSpanish } from "../src/content/es.ts";
import { noteFor, periodSnacks } from "../src/lib/cycle-notes.ts";
import { ALLERGENS, DIETS } from "../src/lib/types.ts";

test("every starter item has Spanish text that matches the English", () => {
  const all = [...exercises, ...workouts, ...programs, ...recipes, ...mealPlans];
  assert.equal(new Set(all.map((d) => d._id)).size, all.length);
  assert.deepEqual(Object.keys(es).filter((id) => !all.some((d) => d._id === id)), []);
  for (const d of all) for (const [k, v] of Object.entries(d)) if (v && typeof v === "object" && "en" in v) {
    const own = (v as { es?: string | string[] }).es;
    // Without a translation withSpanish falls back to the English text itself.
    assert.ok(own?.length && (es[d._id] || own !== v.en), `${d._id} ${k}`);
    if (Array.isArray(v.en)) assert.equal(own.length, v.en.length, `${d._id} ${k}`);
  }
});
test("items saved before Spanish get it, and edited Spanish is kept", () => {
  const old = (_id: string) => ({ _id, title: { en: "A", ka: "B" }, minutes: 5 });
  assert.deepEqual(withSpanish(old("home-core")), { _id: "home-core", title: { en: "A", ka: "B", es: "Abdomen en casa" }, minutes: 5 });
  assert.deepEqual(withSpanish(old("new")).title, { en: "A", ka: "B", es: "A" });
  assert.deepEqual(withSpanish({ _id: "home-core", title: { en: "A", ka: "B", es: "C" } }).title.es, "C");
  assert.deepEqual(parseState({ logs: [{ ...log("1"), title: { en: "a", ka: "b" } }] }).logs[0].title, { en: "a", ka: "b", es: "a" });
});
test("each cycle day has its note", () => {
  const days = run("2026-01-01", 5), note = (d: string) => noteFor(cycleInfo(days.filter((x) => x <= d), fb, d)!);
  assert.deepEqual(["01-02", "01-03", "01-08", "01-14", "01-18", "01-24", "01-31"].map((d) => note(`2026-${d}`)), ["period1", "period2", "follicular", "ovulatory", "luteal1", "luteal2", "late"]);
});
test("period snacks respect diet and allergies and never run out", () => {
  for (const diet of DIETS) for (let day = 1; day <= 15; day++) {
    assert.equal(new Set(periodSnacks(day, { diet, allergies: ALLERGENS })).size, 3);
    assert.equal(new Set(periodSnacks(day, { diet, allergies: [] })).size, 3);
    if (diet === "vegan") assert.ok(!periodSnacks(day, { diet, allergies: [] }).some((s) => ["egg", "matsoni", "chocolate"].includes(s)));
  }
});
test("every dish gets a photo that exists", () => {
  for (const r of recipes) assert.ok(FOOD.has(photoOf(r, "lunch")), r._id);
  assert.equal(photoOf({ _id: "x", photo: "tofu-rice" }, "snack"), "tofu-rice");
  for (const m of ["breakfast", "lunch", "dinner", "snack"] as const) assert.ok(FOOD.has(photoOf({ _id: "x", photo: "nope" }, m)));
});

import { continuesProgram, liftsOf, minutesOf, nextLeft, restBetween, stepsOf } from "../src/lib/session.ts";
test("a session can be short, pauses between exercises and counts only finished sets", () => {
  const items = [{ exercise: "a", sets: 2, reps: 10, secs: 0, rest: 0 }, { exercise: "b", sets: 3, reps: 0, secs: 60, rest: 30 }];
  const full = stepsOf(items, false);
  assert.equal(full.length, 5);
  assert.deepEqual(stepsOf(items, true).map((s) => [s.n, s.set]), [[0, 1], [1, 1]]);
  assert.deepEqual(full.slice(1).map((to, i) => restBetween(full[i], to)), [0, 10, 30, 30]);
  assert.equal(nextLeft(full, new Set(), -1), 0);
  assert.equal(nextLeft(full, new Set([0, 2, 3]), 0), 1);
  assert.equal(nextLeft(full, new Set([2, 3, 4]), 4), 0, "skipped sets come back after the last one");
  assert.equal(nextLeft(full, new Set([0, 1, 2, 3, 4]), 4), -1);
  assert.deepEqual(liftsOf(full, new Set([0, 1, 2]), () => true), [{ exercise: "a", reps: 10, sets: 2 }]);
  assert.deepEqual(liftsOf(full, new Set([0]), () => false), []);
  assert.equal(minutesOf(full.slice(2, 4)), 3);
  for (const w of workouts) assert.equal(minutesOf(stepsOf(w.items, false)), w.minutes, w._id);
  const p = { week: ["x", "y"], weeks: 1, done: 1 };
  assert.deepEqual([continuesProgram(p, { _id: "y" }), continuesProgram(p, { _id: "x" }), continuesProgram({ ...p, done: 2 }, { _id: "x" }), continuesProgram(null, { _id: "x" })], [true, false, false, false]);
});
test("library workouts show different photos, each from one of its own exercises", () => {
  const photos = workouts.map((w) => photoOfWorkout(w) ?? w.type);
  assert.equal(new Set(photos).size, photos.length);
  for (const w of workouts) assert.ok(["prenatal", "postnatal"].includes(w.type) || w.items.some((i) => i.exercise === photoOfWorkout(w)), w._id);
  assert.equal(photoOfWorkout({ _id: "x", type: "yoga", items: [{ exercise: "gone" }] }), undefined);
});

import { scaled } from "../src/lib/amounts.ts";
test("ingredient amounts follow the portion, and unclear lines keep the sum visible", () => {
  assert.deepEqual(["50 g oats", "15 გ ნიგოზი", "2 eggs", "1 cdta. de miel", "Lemon", "1 tin (120 g) tuna", "½ onion", "2-3 carrots"].map((x) => scaled(x, 1.25)),
    ["65 g oats", "19 გ ნიგოზი", "2½ eggs", "1¼ cdta. de miel", "Lemon", "1 tin (120 g) tuna × 1.25", "⅔ onion", "2-3 carrots × 1.25"]);
  assert.deepEqual(["1,000 ml water", "0.1 kg butter", "1/2 lemon", "1 1/2 cups milk", "1½ tbsp oil", "⅛ tsp salt"].map((x) => scaled(x, 1.5)),
    ["1500 ml water", "150 g butter", "¾ lemon", "2¼ cups milk", "2¼ tbsp oil", "⅛ tsp salt"]);
  assert.equal(scaled("1 grape", 0.5), "½ grape");
  assert.equal(scaled("50 g oats", 1), "50 g oats");
});

test("water averages skip empty days and custom amounts keep their millilitres", () => {
  assert.equal(averageMl([8, 0, undefined, 4]), 1200);
  assert.equal(averageMl([]), 0);
  for (const ml of [1, 330, 335, 5999]) assert.equal(toMl(ml / 200), ml);
});
test("a lift keeps its heaviest set per day, in date order", () => {
  const set = (date: string, kg: number) => ({ date, kg });
  assert.deepEqual(bestPerDay([set("2026-01-05", 8), set("2026-01-02", 0), set("2026-01-05", 10), set("2026-01-05", 9)]), [set("2026-01-02", 0), set("2026-01-05", 10)]);
});

import { mayLose, programGoal, programsFor } from "../src/lib/plan.ts";
import { suggest } from "../src/lib/personal.ts";
import { PROGRAM_GOALS } from "../src/lib/types.ts";
test("every woman gets an open program for her goal that she can do from start to end", () => {
  for (const goal of ["lose", "maintain", "gain", "flexibility"] as const) for (const level of ["beginner", "intermediate", "advanced"] as const)
    for (const maternity of ["none", "pregnant", "postpartum"] as const) for (const equipment of [[], ["dumbbells"], ["machines"], ["machines", "treadmill", "stairmaster"]]) {
      const p = { ...profile, goal, level, maternity, equipment }, [best] = programsFor(p, programs, workouts, false), can = suitable(p, workouts).map((w) => w._id);
      assert.ok(best && !best.premium && best.goal === programGoal(p) && best.week.every((id) => can.includes(id)), JSON.stringify([goal, level, maternity, equipment]));
    }
  for (const p of programs) assert.equal(p.goal === "mother", p.week.some((id) => isMother(workouts.find((w) => w._id === id)!)), p._id);
  assert.deepEqual(PROGRAM_GOALS.filter((g) => !programs.some((p) => p.goal === g && !p.premium)), []);
});
test("losing weight is never suggested to minors, around pregnancy or below a healthy weight", () => {
  const p = { ...profile, goal: "lose" as const };
  assert.equal(programGoal(p), "lose");
  for (const o of [{ age: 16 }, { maternity: "pregnant" as const }, { height: 170, weight: 50 }]) { assert.equal(mayLose({ ...p, ...o }), false); assert.notEqual(programGoal({ ...p, ...o }), "lose"); }
  assert.equal(suggest({ ...p, maternity: "pregnant" }, false).workout.effort, "gentle");
  assert.equal(suggest(p, true).workout.effort, "gentle");
});

import { partsOf } from "../src/lib/parts.ts";
test("every gym and home strength session has a warm-up, strength and stretching, and the treadmill and stairs only come inside such a session", () => {
  for (const w of workouts) {
    const parts = partsOf(w.items), whole = parts && ["warmup", "strength", "cooldown"].every((x) => parts.includes(x as "warmup"));
    if (["machines", "weights", "home"].includes(w.type)) assert.ok(whole, w._id);
    if (w.equipment.some((e) => e === "treadmill" || e === "stairmaster")) assert.equal(w.type, "machines", w._id);
    if (w.type === "yoga" || w.type === "stretching") assert.equal(parts, null, w._id);
    if (w._id.startsWith("burn-") || w._id.startsWith("tone-")) assert.ok(parts!.includes("cardio"), w._id);
  }
});
test("the weekly gym plan ends sessions with cardio to lose weight and stays with heavy sets to gain", () => {
  const cardio = (goal: "lose" | "gain") => weeklyPlan({ ...profile, goal, days: 4, equipment: ["machines"] }, workouts).filter((d) => d.workout.type === "machines").map((d) => partsOf(d.workout.items)!.includes("cardio"));
  assert.deepEqual(cardio("lose"), [true, true, true]);
  assert.ok(cardio("gain").length >= 2 && !cardio("gain").includes(true));
});
test("only the admin's verified account gets into the admin page", () => {
  const admin = "boss@example.com", user = (email: string, emailVerified: boolean) => ({ email, emailVerified });
  assert.equal(adminRole(user("boss@example.com", true), admin), "owner");
  assert.equal(adminRole(user("Boss@Example.com", true), ` ${admin} `), "owner");
  // Anyone can sign up with a password and this address.
  assert.equal(adminRole(user("boss@example.com", false), admin), undefined);
  assert.equal(adminRole(user("other@example.com", true), admin), undefined);
  assert.equal(adminRole(null, admin), undefined);
  const two = `${admin}, second@example.com,`;
  for (const [email, is] of [["boss@example.com", "owner"], ["Second@example.com", "owner"], ["other@example.com", undefined], ["second@example.co", undefined], ["", undefined]] as const) assert.equal(adminRole(user(email, true), two), is);
  assert.equal(adminRole(user("second@example.com", false), two), undefined);
  const given = { adminSince: new Date() };
  assert.equal(adminRole({ ...user("other@example.com", true), ...given }, admin), "admin");
  assert.equal(adminRole({ ...user("other@example.com", false), ...given }, admin), "admin");
  assert.equal(adminRole({ ...user("boss@example.com", false), adminSince: null }, admin), undefined);
  assert.equal(adminRole({ ...user("boss@example.com", true), ...given }, admin), "owner");
  for (const unset of [undefined, "", " "]) assert.equal(adminRole(user("", true), unset), undefined);
});
test("sign-up details come from the request", () => {
  const phone = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1";
  assert.deepEqual(signupInfo(new Headers({ "x-vercel-ip-country": "GE", "x-vercel-ip-city": "S%C3%A3o%20Paulo", "user-agent": phone })), { signupCountry: "GE", signupCity: "São Paulo", signupDevice: "iPhone, Safari" });
  assert.deepEqual(signupInfo(new Headers({ "x-vercel-ip-country": "<b>", "x-vercel-ip-city": "%E0" })), { signupCity: "%E0" });
  assert.deepEqual(signupInfo(undefined), {});
  assert.equal(deviceOf("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36 Edg/140.0"), "Windows, Edge");
  assert.equal(deviceOf("Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36 Instagram 390.0"), "Android, Instagram");
});
test("the saved theme wins, otherwise the device decides", () => {
  const shown = (saved: string | null, deviceDark: boolean) => {
    const documentElement = { dataset: {} as Record<string, string> }, on = () => {};
    const window = {}, document = { documentElement, querySelectorAll: () => [], addEventListener: on };
    new Function("window", "document", "matchMedia", "localStorage", "dispatchEvent", "addEventListener", themeScript)(
      window, document, () => ({ matches: deviceDark, addEventListener: on }), { getItem: () => saved }, on, on);
    return documentElement.dataset.theme;
  };
  assert.deepEqual([shown("dark", false), shown("light", true), shown("auto", true), shown(null, true), shown(null, false)], ["dark", "light", "dark", "dark", "light"]);
});

test("Premium lasts through its last day in Georgia, then ends by itself", () => {
  const premiumSince = new Date("2026-12-01T10:00:00Z"), premiumUntil = endOfDay("2026-12-31"), at = (s: string) => new Date(s);
  assert.equal(isPremium({ premiumSince, premiumUntil }, at("2026-12-31T19:59:00Z")), true);
  assert.equal(isPremium({ premiumSince, premiumUntil }, at("2026-12-31T20:00:00Z")), false);
  assert.equal(isPremium({ premiumSince: premiumSince.toISOString(), premiumUntil: null }), true);
  for (const never of [null, undefined, {}, { premiumUntil: endOfDay("2099-01-01") }]) assert.equal(isPremium(never), false);
  assert.deepEqual(planInfo({ premiumSince, premiumUntil }, at("2026-12-30T21:00:00Z")), { active: true, since: "2026-12-01", until: "2026-12-31", left: 0, asked: undefined, trial: false });
  assert.deepEqual(planInfo({ premiumSince, premiumUntil }, at("2027-01-02T00:00:00Z")), { active: false, since: "2026-12-01", until: "2026-12-31", left: undefined, asked: undefined, trial: false });
});
test("the free week lasts at least 7 days, comes once, and is not the paid plan", () => {
  for (const at of ["2026-12-28T19:59:00Z", "2026-12-28T20:01:00Z", "2026-12-28T08:00:00Z"]) {
    const now = new Date(at), u = startTrial(now), days = (n: number) => new Date(+now + n * 86_400_000);
    assert.ok(canTry({}) && canTry(null) && !canTry(u) && !canTry({ premiumSince: now }));
    assert.ok(onTrial(u, days(7)) && !isPremium(u, days(8)) && !onTrial(u, days(8)), at);
    // Premium given during the week has its own start.
    assert.ok(!onTrial({ ...u, premiumSince: days(2), premiumUntil: null }, days(3)));
  }
});
test("plan dates: months are clamped, and past or broken dates are refused", () => {
  assert.deepEqual([addMonths("2027-01-31", 1), addMonths("2026-12-27", 1), addMonths("2028-02-29", 12)], ["2027-02-28", "2027-01-27", "2029-02-28"]);
  const now = new Date("2026-12-27T21:00:00Z"); // already the 28th in Georgia
  assert.equal(validUntil("2026-12-28", now), true);
  for (const bad of ["2026-12-27", "2027-02-30", "", null, 5, { $gt: "" }, "2100-01-01"]) assert.equal(validUntil(bad, now), false);
});

import { barred, CHALLENGES, logged, maySweat, standing } from "../src/lib/challenges.ts";
import { challengeDays } from "../src/content/challenge-days.ts";
test("every challenge has a free workout for each day, with recovery every seventh", () => {
  for (const c of CHALLENGES) {
    const days = challengeDays[c.id] ?? [];
    assert.equal(days.length, c.tasks.includes("workout") ? c.days : 0, c.id);
    for (const [i, id] of days.entries()) {
      const w = workouts.find((x) => x._id === id);
      assert.ok(w && !w.premium, id);
      if (i % 7 === 6) assert.equal(w.type, "stretching", `${c.id} day ${i + 1}`);
      if (!c.dumbbells) assert.ok(!w.equipment.includes("dumbbells"), id);
    }
  }
  assert.deepEqual(CHALLENGES.filter((c) => c.price).map((c) => [c.days, c.price]), [[28, "$5.99"], [75, "$11.99"]]);
});
test("a missed date does not cost a challenge day", () => {
  const days = ["2026-01-01", "2026-01-04"];
  assert.deepEqual(standing({ days }, 28, "2026-01-09"), { done: 2, doneToday: false, finished: false, day: 3 });
  assert.deepEqual(standing({ days }, 28, "2026-01-04"), { done: 2, doneToday: true, finished: false, day: 2 });
  assert.equal(standing({ days }, 2, "2026-01-09").finished, true);
  const s = { water: { "2026-01-04": 8 }, waterGoal: 8, logs: [{ date: "2026-01-04", workoutId: "a" }] };
  assert.deepEqual([logged("water", s, "2026-01-04"), logged("workout", s, "2026-01-04", "a"), logged("workout", s, "2026-01-04", "b"), logged("water", s, "2026-01-05")], [true, true, false, false]);
  assert.deepEqual([maySweat(null), maySweat(profile), maySweat({ ...profile, age: 17 }), maySweat({ ...profile, maternity: "pregnant" })], [true, true, false, false]);
  const open = (p: Profile) => CHALLENGES.filter((c) => !barred(c, p)).map((c) => c.id);
  assert.deepEqual([open({ ...profile, maternity: "postpartum" }), open({ ...profile, age: 16 }).length, open(profile).length], [["steps-14"], 3, 5]);
});
test("challenges from two devices are joined and unknown ones dropped", () => {
  const on = (days: string[], date: string, done: string[]) => parseState({ challenges: [{ id: "stretch-7", days, ticks: { date, done } }, { id: "nope", days: [] }] });
  const m = mergeStates(on(["2026-01-01"], "2026-01-02", ["water", "x"]), on(["2026-01-02", "bad"], "2026-01-02", ["workout"])).challenges;
  assert.deepEqual(m.map((c) => [c.id, c.days, c.ticks.done.sort()]), [["stretch-7", ["2026-01-01", "2026-01-02"], ["water", "workout"]]]);
});

import { isEmail } from "../src/lib/topics.ts";
import { legal } from "../src/content/legal.ts";
test("a contact email is one address that is safe in a mail link", () => {
  for (const ok of ["a@b.ge", "first.last+x@mail.example.com"]) assert.ok(isEmail(ok), ok);
  for (const bad of ["", "a@b", "a b@c.ge", "a@b.ge?bcc=x@y.ge", "a@b.ge&cc=x", "a@b.ge\nx@y.ge", `${"a".repeat(260)}@b.ge`, null, { $ne: 1 }]) assert.ok(!isEmail(bad), String(bad));
});
test("every legal page has the same parts in each language", () => {
  for (const [doc, p] of Object.entries(legal)) for (const lang of ["ka", "es"] as const) assert.deepEqual(p[lang].parts.map((x) => x.length), p.en.parts.map((x) => x.length), `${doc} ${lang}`);
});

test("photo requests are signed as Cloudinary documents, and only our own photos can be deleted", () => {
  // The example from Cloudinary's documentation on signatures.
  assert.equal(sign({ timestamp: "1315060510", public_id: "sample_image", eager: "w_400,h_300,c_pad|w_260,h_200,c_crop" }, "abcd"), "bfd09f95f331f558cbd1320e67aa8d488770583e");
  assert.ok(isPhotoId(`fitwomen/${crypto.randomUUID()}`));
  for (const id of ["other/photo", "fitwomen/../x", "fitwomen/.*", null]) assert.ok(!isPhotoId(id));
});

test("only real photo files are accepted, whatever their name says", () => {
  const bytes = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));
  for (const ok of ["\xff\xd8\xff\xe0", "\x89PNG\r\n\x1a\n", "RIFF\0\0\0\0WEBPVP8 ", "\0\0\0\x18ftypheic", "\0\0\0\x18ftypavif"]) assert.ok(isPhotoFile(bytes(ok)), ok);
  for (const no of ["", "<script>alert(1)</script>", "<svg onload=alert(1)>", "<?xml version='1.0'?><svg/>", "#!/bin/sh", "%PDF-1.7", "GIF89a", "RIFF\0\0\0\0WAVE", "\0\0\0\x18ftypisom", "\x7fELF"]) assert.ok(!isPhotoFile(bytes(no)), no);
});

test("Mama Premium opens Premium, but Premium does not open Mama, and each has its own free week", () => {
  const now = new Date("2026-12-29T10:00:00Z"), week = startTrial(now);
  const mama = Object.fromEntries(Object.entries(week).map(([k, v]) => [field("mama", k as keyof typeof week), v]));
  assert.deepEqual([hasAny(mama, now), isMama(mama, now), isPremium(mama, now)], [true, true, false]);
  assert.deepEqual([hasAny(week, now), isMama(week, now)], [true, false]);
  assert.ok(canTry(mama) && !canTry(planOf(mama, "mama")) && canTry(planOf(week, "mama")) && onTrial(planOf(mama, "mama"), now));
});

test("the week and stage follow the due date or the birth date", () => {
  const now = "2026-12-29", at = (maternity: "pregnant" | "postpartum", motherDate?: string) => { const p = { maternity, motherDate }; return [motherWeek(p, now), stageOf(p, now)?.id]; };
  assert.deepEqual([at("pregnant", "2026-12-29"), at("pregnant", "2027-03-23"), at("pregnant", "2027-06-30"), at("pregnant", "2027-10-05")], [[40, "birth"], [28, "t3"], [13, "t1"], [0, "t1"]]);
  assert.deepEqual([at("pregnant", "2026-10-01"), at("pregnant", "2028-01-01"), at("pregnant")], [[null, undefined], [null, undefined], [null, undefined]]);
  assert.deepEqual([at("postpartum", "2026-12-29"), at("postpartum", "2026-11-17"), at("postpartum", "2026-10-06")], [[0, "p1"], [6, "p2"], [12, "p3"]]);
  assert.deepEqual(STAGES.filter((s) => !programs.some((p) => p._id === s.program)), []);
});

test("after birth nothing harder comes before its week, and without a date only the gentle sessions do", () => {
  const ids = (motherDate?: string, maternity: "pregnant" | "postpartum" = "postpartum") => suitable({ ...profile, maternity, motherDate, equipment: ["dumbbells"] }, workouts, "2026-12-29").map((w) => w._id);
  for (const early of [undefined, "2026-12-20"]) assert.ok(!ids(early).some((id) => /rebuild|strong/.test(id)) && ids(early).includes("postnatal-reconnect"));
  assert.ok(ids("2026-11-10").includes("mama-rebuild-core") && !ids("2026-11-10").includes("mama-strong-lower") && ids("2026-09-01").includes("mama-strong-lower"));
  assert.ok(ids(undefined, "pregnant").includes("prenatal-gentle") && !ids(undefined, "pregnant").includes("mama-birth-moves"));
});

test("pregnancy workouts use only the exercises made for it, and no paid workout is in a free program", () => {
  for (const w of workouts) if (w.type === "prenatal") assert.ok(w.items.every((i) => i.exercise.startsWith("Mama_")), w._id);
  for (const p of programs) if (p.goal === "mother") assert.equal(p.week.some((id) => workouts.find((w) => w._id === id)!.premium), p.premium, p._id);
});
