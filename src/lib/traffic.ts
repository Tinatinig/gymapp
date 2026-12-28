import "server-only";
import { requireAdmin } from "./admin";
import { addDays } from "./dates";
import { visitsCol } from "./db";
import { adminDay } from "./premium";
import { perDay, summarize } from "./visits";

export const RANGES = [7, 30, 90] as const;

/** The last `days` Georgian days with today, and the same number of days before them. */
export async function traffic(days: number) {
  await requireAdmin();
  const today = adminDay(new Date()), from = addDays(today, 1 - days), start = new Date(`${from}T00:00:00+04:00`), before = new Date(`${addDays(from, -days)}T00:00:00+04:00`);
  // shortcut: reads at most 200,000 views and adds them up here, group them in the database when there are more
  const all = await (await visitsCol()).find({ at: { $gte: before } }, { projection: { _id: 0 } }).sort({ at: -1 }).limit(200_000).toArray();
  const recent = all.filter((v) => v.at >= start), online = new Date(Date.now() - 5 * 60_000);
  return {
    now: summarize(recent), before: summarize(all.filter((v) => v.at < start)),
    days: perDay(recent, from, today), old: perDay(all, addDays(from, -days), addDays(from, -1)),
    online: new Set(all.filter((v) => v.at >= online).map((v) => v.visitor)).size,
  };
}
