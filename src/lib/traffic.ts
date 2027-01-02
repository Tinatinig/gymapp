import "server-only";
import { requireAdmin } from "./admin";
import { addDays } from "./dates";
import { visitsCol } from "./db";
import { adminDay } from "./premium";
import { perDay, summarize } from "./visits";

export const RANGES = [7, 30, 90] as const;

/** The first and last of the last `days` Georgian days, and the first of the same number of days before them. */
export function period(days: number) {
  const today = adminDay(new Date()), from = addDays(today, 1 - days);
  return { today, from, before: addDays(from, -days) };
}

/** Visits in the last `days` days with today, and in the same number of days before them. */
export async function traffic(days: number) {
  await requireAdmin();
  const { today, from, before } = period(days), start = new Date(`${from}T00:00:00+04:00`);
  // shortcut: reads at most 200,000 views and adds them up here, group them in the database when there are more
  const visits = await visitsCol();
  const [all, first] = await Promise.all([visits.find({ at: { $gte: new Date(`${before}T00:00:00+04:00`) } }, { projection: { _id: 0 } }).sort({ at: -1 }).limit(200_000).toArray(), visits.findOne({}, { sort: { at: 1 }, projection: { at: 1 } })]);
  const recent = all.filter((v) => v.at >= start), online = new Date(Date.now() - 5 * 60_000);
  return {
    now: summarize(recent), before: summarize(all.filter((v) => v.at < start)),
    days: perDay(recent, from, today), old: perDay(all, before, addDays(from, -1)),
    /** The first counted day, when it is later than the start of the period. */
    since: first && adminDay(first.at) > from ? adminDay(first.at) : undefined,
    online: new Set(all.filter((v) => v.at >= online).map((v) => v.visitor)).size,
  };
}
