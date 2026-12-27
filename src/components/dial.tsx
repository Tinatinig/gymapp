"use client";
import { useRef, useState } from "react";
import { useApp } from "./context";
import { Icon } from "./ui";

const GAP = 12;
/** Past its end the ruler follows the finger less and less, like a rubber band. */
export const rubber = (over: number, size: number) => Math.sign(over) * size * (1 - 1 / ((Math.abs(over) * 0.55) / size + 1));

/** A number on a ruler: drag it, press plus and minus, or use the arrow keys. */
export function Dial({ label, unit, value, min, max, step = 1, onChange }: { label: string; unit?: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  const { t } = useApp();
  /** Where the ruler is while a finger is on it, in steps from the start. It may be past an end. */
  const [at, setAt] = useState<number | null>(null);
  const drag = useRef<{ x: number; from: number } | null>(null);
  const last = Math.round((max - min) / step), fix = (n: number) => Math.min(last, Math.max(0, Math.round(n)));
  const own = Math.min(last, Math.max(0, (value - min) / step)), pos = at ?? own;
  const show = at === null ? value : min + fix(at) * step;
  const over = pos < 0 ? pos : pos > last ? pos - last : 0, x = -((pos - over) * GAP + rubber(over * GAP, 90));
  const to = (n: number) => { const v = min + fix(n) * step; if (v !== value) onChange(v); };
  const drop = () => { if (at !== null) to(at); drag.current = null; setAt(null); };
  const near = (by: number) => to(by > 0 ? Math.floor(own + 1e-6) + 1 : Math.ceil(own - 1e-6) - 1);
  const side = "grid size-14 shrink-0 place-items-center rounded-full border border-edge bg-card hover:border-muted active:scale-95 disabled:opacity-35 transition-transform";
  return (
    <div role="group" aria-label={label}>
      <p className="label mb-0!">{label}</p>
      <div className="flex items-center gap-3">
        <button type="button" className={side} aria-label={`${label}: ${t("dLess")}`} disabled={own <= 0} onClick={() => near(-1)}><Icon name="minus" /></button>
        <div role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={show} aria-valuetext={`${show} ${unit ?? ""}`.trim()}
          className="min-w-0 flex-1 cursor-grab touch-pan-y rounded-2xl py-1 text-center select-none active:cursor-grabbing"
          onKeyDown={(e) => {
            const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
            if (by) near(by); else if (e.key === "PageUp" || e.key === "PageDown") to(own + (e.key === "PageUp" ? 10 : -10)); else if (e.key === "Home") to(0); else if (e.key === "End") to(last); else return;
            e.preventDefault();
          }}
          onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, from: own }; }}
          onPointerMove={(e) => { const d = drag.current; if (d && (at !== null || Math.abs(e.clientX - d.x) > 3)) setAt(d.from - (e.clientX - d.x) / GAP); }}
          onPointerUp={drop} onPointerCancel={() => { drag.current = null; setAt(null); }}>
          <span className="display text-4xl tabular-nums">{show}</span>{unit && <span className="ml-1.5 text-muted">{unit}</span>}
          <span aria-hidden="true" className="dial relative mt-1 block h-9 overflow-hidden">
            <span className={`absolute inset-y-0 left-1/2 ${at === null ? "transition-transform duration-500 ease-[cubic-bezier(.2,1.3,.4,1)] motion-reduce:transition-none" : ""}`} style={{ width: last * GAP + 2, transform: `translateX(${x - 1}px)`, backgroundImage: `repeating-linear-gradient(90deg, var(--color-muted) 0 2px, transparent 2px ${GAP * 5}px), repeating-linear-gradient(90deg, var(--color-edge) 0 2px, transparent 2px ${GAP}px)`, backgroundSize: "100% 60%, 100% 34%", backgroundRepeat: "no-repeat" }} />
            <span className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 rounded-full bg-rose" />
          </span>
        </div>
        <button type="button" className={side} aria-label={`${label}: ${t("dMore")}`} disabled={own >= last} onClick={() => near(1)}><Icon name="plus" /></button>
      </div>
    </div>
  );
}
