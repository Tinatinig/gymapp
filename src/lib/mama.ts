import { addDays, diffDays } from "./dates.ts";
import type { Profile } from "./plan.ts";

/** Content for pregnancy and the time after birth. */
export const isMother = (x: { type?: string }) => x.type === "prenatal" || x.type === "postnatal";

/** The only workout type for women who are pregnant or gave birth recently. */
export const stageType = (p: Pick<Profile, "maternity"> | null | undefined) => (p?.maternity === "pregnant" ? "prenatal" : p?.maternity === "postpartum" ? "postnatal" : null);
/** Exercises made for this time, see content/mama-moves.ts. */
export const isMotherMove = (id: string) => /^(Mama|Post)_/.test(id);

export type StageId = "t1" | "t2" | "t3" | "birth" | "csection" | "p1" | "p2" | "p3";
/** The parts of the way, by finished weeks of pregnancy or since birth. `program` is the one made for it. */
export const STAGES: { id: StageId; of: "pregnant" | "postpartum"; from: number; to: number; program: string }[] = [
  { id: "t1", of: "pregnant", from: 0, to: 13, program: "mama-t1" }, { id: "t2", of: "pregnant", from: 14, to: 27, program: "mama-t2" },
  { id: "t3", of: "pregnant", from: 28, to: 35, program: "mama-t3" }, { id: "birth", of: "pregnant", from: 36, to: 44, program: "mama-birth" },
  { id: "p1", of: "postpartum", from: 0, to: 5, program: "postnatal-4-weeks" }, { id: "csection", of: "postpartum", from: 0, to: 5, program: "mama-csection" },
  { id: "p2", of: "postpartum", from: 6, to: 11, program: "mama-rebuild" }, { id: "p3", of: "postpartum", from: 12, to: 999, program: "mama-strong" },
];
/** Short sessions against one complaint, good in any week of pregnancy. */
export const RELIEF = ["mama-back-relief", "mama-legs-relief", "mama-sleep"];

/** The weeks a workout is made for. One that is not here suits every week of its time. */
const WEEKS: Record<string, [from: number, to: number]> = {
  "mama-t1-strength": [0, 13], "mama-t1-energy": [0, 13], "mama-t2-lower": [14, 27], "mama-t2-upper": [14, 27], "mama-t2-cardio": [14, 27],
  "mama-t3-steady": [28, 44], "mama-t3-arms": [28, 44], "mama-t3-open": [28, 44], "mama-birth-ready": [36, 44], "mama-birth-moves": [36, 44],
  "mama-rebuild-core": [6, 999], "mama-rebuild-body": [6, 999], "mama-strong-lower": [12, 999], "mama-strong-upper": [12, 999], "mama-strong-cardio": [12, 999],
};

type Mother = Pick<Profile, "maternity" | "motherDate">;
/** A pregnancy lasts 280 days up to the due date. */
const TERM = 280;
/** Finished weeks of pregnancy, or since birth. Null without a date, or when the date cannot be right any more. */
export function motherWeek({ maternity, motherDate }: Mother, now: string): number | null {
  if (maternity === "none" || !motherDate) return null;
  const week = Math.floor((maternity === "pregnant" ? TERM - diffDays(now, motherDate) : diffDays(motherDate, now)) / 7);
  return week < 0 || (maternity === "pregnant" && week > 44) ? null : week;
}
/** The first and last date she can enter: a due date up to 40 weeks ahead, or a birth in the last two years. */
export const motherDates = (maternity: "pregnant" | "postpartum", now: string): [string, string] => (maternity === "pregnant" ? [addDays(now, -14), addDays(now, TERM)] : [addDays(now, -730), now]);
export const stageOf = (p: Mother, now: string) => { const week = motherWeek(p, now); return week === null ? null : STAGES.find((s) => s.of === p.maternity && week >= s.from && week <= s.to) ?? null; };
/** Without a date she gets only what suits every week. */
export const suitsWeek = (id: string, week: number | null) => { const w = WEEKS[id]; return !w || (week !== null && week >= w[0] && week <= w[1]); };
