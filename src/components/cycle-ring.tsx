import { phaseOf, type CycleInfo, type Phase } from "@/lib/cycle";
import type { T } from "@/lib/i18n";

export const PHASE_COLOR: Record<Phase, string> = { menstrual: "#a8475c", follicular: "#2a9d8f", ovulatory: "#b5700f", luteal: "#5b6bc0" };
export const PHASES = Object.keys(PHASE_COLOR) as Phase[];

/** One segment per day of the cycle, starting at the top. Today is the marked one. */
export function CycleRing({ info, t }: { info: CycleInfo; t: T }) {
  const { length, periodLength, phase } = info;
  const day = Math.min(info.day, length);
  const at = (d: number, r: number) => {
    const a = (d / length) * 2 * Math.PI - Math.PI / 2;
    return [(100 + r * Math.cos(a)).toFixed(2), (100 + r * Math.sin(a)).toFixed(2)];
  };
  const [mx, my] = at(day - 0.5, 84);
  return (
    <svg viewBox="0 0 200 200" className="w-full max-w-60" role="img" aria-label={`${t("cycleDay", { n: info.day })}, ${t(phase)}`}>
      {Array.from({ length }, (_, i) => {
        const [x1, y1] = at(i + 0.1, 84), [x2, y2] = at(i + 0.9, 84);
        const p = phaseOf(i + 1, length, periodLength);
        return <path key={i} d={`M${x1} ${y1}A84 84 0 0 1 ${x2} ${y2}`} stroke={PHASE_COLOR[p]} strokeWidth="9" fill="none" opacity={i < day ? 1 : 0.35}><title>{`${t("cycleDay", { n: i + 1 })}: ${t(p)}`}</title></path>;
      })}
      <circle cx={mx} cy={my} r="9" fill={PHASE_COLOR[phase]} stroke="#fff" strokeWidth="4" />
      <text x="100" y="98" textAnchor="middle" fontSize="30" fill="#2b2327" fontFamily="var(--font-serif)">{t("cycleDay", { n: info.day })}</text>
      <text x="100" y="120" textAnchor="middle" fontSize="11.5" fill="#6f6166">{t(phase)}</text>
    </svg>
  );
}
