"use client";
import { useRef, type ReactNode } from "react";
import { useApp } from "./context";
import { Icon } from "./ui";

/** A titled row of cards that scrolls sideways, by touch or with the arrows on wide screens. */
export function Shelf({ id, title, cards, width, className = "", children }: { id: string; title: string; cards: ReactNode[]; /** Of one card. */ width: string; className?: string; children?: ReactNode }) {
  const { t } = useApp();
  const row = useRef<HTMLUListElement>(null);
  const move = (by: number) => row.current?.scrollBy({ left: by * row.current.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <section aria-labelledby={id} className={`min-w-0 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-4"><h2 id={id} className="display text-3xl sm:text-4xl">{title}</h2>
        <div className="flex gap-2 max-md:hidden">{([[-1, "back", "fBack"], [1, "forward", "fNext"]] as const).map(([by, icon, label]) => <button key={icon} type="button" aria-label={t(label)} onClick={() => move(by)} className="grid size-12 place-items-center rounded-full bg-card hover:bg-blush"><Icon name={icon} /></button>)}</div></div>
      <ul ref={row} className="shelf gap-4">{cards.map((c, i) => <li key={i} className={`shrink-0 ${width}`}>{c}</li>)}</ul>
      {children}
    </section>
  );
}
