import type { Key, translator } from "./i18n";
import type { Top } from "./visits";

/** What the app offers. Sign-in, settings and legal pages say little about what women like. */
const PARTS: Record<string, Key> = { "/": "today", "/workouts": "workouts", "/programs": "programs", "/plan": "weeklyPlan", "/meals": "meals", "/cycle": "cycle", "/progress": "progress", "/challenges": "challenges", "/personal": "madeForYou", "/premium": "premium", "/mama": "mother" };
export const partsOf = (parts: Top, t: ReturnType<typeof translator>) => parts.flatMap((p) => (PARTS[p.name] ? [{ name: t(PARTS[p.name]), n: p.visitors }] : []));
