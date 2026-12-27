import { phaseOf, type CycleInfo, type Phase } from "@/lib/cycle";
import type { T } from "@/lib/i18n";

export const PHASE_COLOR: Record<Phase, string> = { menstrual: "var(--color-rose)", follicular: "var(--color-follicular)", ovulatory: "var(--color-ovulatory)", luteal: "var(--color-luteal)" };
export const PHASES = Object.keys(PHASE_COLOR) as Phase[];


const point = (d: number, length: number) => {
  const a = (d / length) * 2 * Math.PI - Math.PI / 2;
  return [(100 + 86 * Math.cos(a)).toFixed(2), (100 + 86 * Math.sin(a)).toFixed(2)];
};

/** One segment per day of the cycle, starting at the top. Days after `day` are paler. */
export function RingDays({ length, periodLength, day, t, grow }: { length: number; periodLength: number; day: number; t?: T; grow?: boolean }) {
  // Rounded ends stick out by half the width, so the line is shortened to leave a 3-unit gap at any cycle length.
  const step = (2 * Math.PI * 86) / length, width = Math.min(11, step * 0.6), inset = (width + 3) / 2 / step;
  return Array.from({ length }, (_, i) => {
    const [x1, y1] = point(i + inset, length), [x2, y2] = point(i + 1 - inset, length);
    const p = phaseOf(i + 1, length, periodLength);
    return (
      <path key={i} d={`M${x1} ${y1}A86 86 0 0 1 ${x2} ${y2}`} stroke={PHASE_COLOR[p]} strokeWidth={width} strokeLinecap="round" fill="none" opacity={i < day ? 1 : 0.28} className={grow ? "day-in" : ""} style={grow ? { animationDelay: `${i * 35}ms` } : undefined}>
        {t && <title>{`${t("cycleDay", { n: i + 1 })}: ${t(p)}`}</title>}
      </path>);
  });
}

/** Today is the marked day. The phase name is in the text beside the ring, where it stays readable. */
export function CycleRing({ info, t, compact }: { info: CycleInfo; t: T; compact?: boolean }) {
  const { length, periodLength, phase } = info;
  const day = Math.min(info.day, length);
  const [mx, my] = point(day - 0.5, length);
  return (
    <svg viewBox="0 0 200 200" className={compact ? "w-32 shrink-0 sm:w-36" : "w-full max-w-64"} role="img" aria-label={`${t("cycleDay", { n: info.day })}, ${t(phase)}`}>
      <RingDays {...{ length, periodLength, day, t }} />
      <circle cx={mx} cy={my} r="11" fill={PHASE_COLOR[phase]} className="stroke-card" strokeWidth="4" />
      <text x="100" y={compact ? 111 : 112} textAnchor="middle" fontSize={compact ? 33 : 34} className="fill-ink" fontWeight="600">{t("cycleDay", { n: info.day })}</text>
    </svg>
  );
}
