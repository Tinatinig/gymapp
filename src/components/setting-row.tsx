"use client";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { useApp } from "./context";
import { Icon } from "./ui";

type Look = { icon: Parameters<typeof Icon>[0]["name"]; title: string; value: string };
const line = "flex min-h-18 w-full items-center gap-4 px-5 py-3 text-left";
const Face = ({ icon, title, value, pulse = 0 }: Look & { pulse?: number }) => <>
  <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-blush text-rose-deep"><Icon name={icon} /></span>
  <span className="min-w-0 flex-1"><span className="block font-semibold">{title}</span><span key={pulse} className={`block text-sm wrap-anywhere text-muted ${pulse ? "pulse" : ""}`}>{value}</span></span>
</>;

/** Opens in place into its own editor. `stamp` is what the editor changes: a new one confirms that it was saved. */
export function SettingRow({ stamp, open, onToggle, children, ...look }: Look & { stamp: unknown; open: boolean; onToggle: () => void; children: ReactNode }) {
  const { t } = useApp();
  const row = useRef<HTMLLIElement>(null);
  const now = JSON.stringify(stamp), [seen, setSeen] = useState(now), [pulse, setPulse] = useState(0);
  if (seen !== now) { setSeen(now); if (open) setPulse(pulse + 1); }
  return (
    <li ref={row} data-on={open || undefined} className="setting scroll-mt-24 overflow-clip rounded-[1.75rem] bg-card max-md:scroll-mb-24"
      onKeyDown={(e) => { if (e.key === "Escape" && open) { onToggle(); row.current?.querySelector("button")?.focus(); } }}
      onTransitionEnd={(e) => { if (open && e.propertyName === "grid-template-rows") row.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}>
      <button type="button" aria-expanded={open} onClick={onToggle} className={line}>
        <Face {...look} pulse={pulse} />
        {/* After a change the arrow melts into a check mark and back. */}
        <span key={pulse} aria-hidden="true" className={`grid size-8 shrink-0 place-items-center text-rose *:col-start-1 *:row-start-1 ${pulse ? "confirm" : ""}`}><span className="turn"><Icon name="down" /></span><span className="tick text-sage-deep opacity-0"><Icon name="check" size={26} /></span></span>
      </button>
      <span role="status" className="sr-only">{open && pulse > 0 && `${t("saved")}: ${look.value}`}</span>
      <div className="setting-body" inert={!open}><div className="min-h-0 overflow-hidden"><div className="grid gap-6 border-t border-line px-5 pt-5 pb-6">{children}</div></div></div>
    </li>
  );
}
export const SettingLink = ({ href, ...look }: Look & { href: string }) => <li className="setting overflow-clip rounded-[1.75rem] bg-card"><Link href={href} className={`${line} hover:text-rose-deep`}><Face {...look} /><span className="grid size-8 place-items-center text-rose"><Icon name="forward" /></span></Link></li>;
