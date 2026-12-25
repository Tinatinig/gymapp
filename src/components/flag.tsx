import type { ReactNode } from "react";
import type { Lang } from "@/lib/types";

/** Drawn rather than emoji: Windows shows letters instead of flag emoji. */
const flags: Record<Lang, ReactNode> = {
  ka: <><path fill="#fff" d="M0 0h30v20H0z" /><path fill="#e0162b" d="M13 0h4v20h-4zM0 8h30v4H0z" />
    {[[6.5, 4], [23.5, 4], [6.5, 16], [23.5, 16]].map(([x, y]) => <path key={`${x} ${y}`} fill="#e0162b" d={`M${x - 0.6} ${y - 2}h1.2v1.4h1.4v1.2h-1.4v1.4h-1.2v-1.4h-1.4v-1.2h1.4z`} />)}</>,
  en: <><path fill="#012169" d="M0 0h30v20H0z" /><path stroke="#fff" strokeWidth="4" d="M0 0l30 20M30 0L0 20" /><path stroke="#c8102e" strokeWidth="1.6" d="M0 0l30 20M30 0L0 20" />
    <path fill="#fff" d="M11.5 0h7v20h-7zM0 6.5h30v7H0z" /><path fill="#c8102e" d="M13 0h4v20h-4zM0 8h30v4H0z" /></>,
  es: <><path fill="#aa151b" d="M0 0h30v20H0z" /><path fill="#f1bf00" d="M0 5h30v10H0z" /></>,
};
export const Flag = ({ lang }: { lang: Lang }) => (
  <svg viewBox="0 0 30 20" aria-hidden="true" className="h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-ink/15">{flags[lang]}</svg>
);
