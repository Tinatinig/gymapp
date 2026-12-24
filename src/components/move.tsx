"use client";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { CLIPS } from "@/lib/media";
import { framesOf, moves, type Frame } from "@/lib/moves";
import { Photo } from "./ui";

const query = "(prefers-reduced-motion: reduce)";
const watch = (f: () => void) => { const m = matchMedia(query); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };
const BG = ["bg-blush", "bg-sage", "bg-sand", "bg-sky", "bg-lilac", "bg-peach"];
const SKIN = ["#e3b196", "#b97a5b", "#8a563f"], TOPS = ["#a8475c", "#4b6648", "#4d7d95", "#b8742f", "#7a6ba6"], PLUM = "#5a2f3f", HAIR = "#3a2329", WOOD = "#c9a88f";

/** Silent looping video. It plays only while on screen, a tap stops or starts it, and it waits for that tap when the visitor prefers less motion. */
function Clip({ id, alt, still, className }: { id: string; alt: string; still: boolean; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || still) return;
    // Refused in battery saver: the still picture stays, which is fine.
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    seen.observe(v);
    return () => { seen.disconnect(); v.pause(); };
  }, [still]);
  const toggle = () => { const v = ref.current!; if (v.paused) v.play().catch(() => {}); else v.pause(); };
  return (
    <button type="button" onClick={toggle} aria-label={alt} aria-pressed={playing} className={`relative block aspect-video w-full overflow-hidden rounded-[1.1rem] bg-blush ${className}`}>
      <video ref={ref} src={`/media/moves/${id}.mp4`} poster={`/media/moves/${id}.jpg`} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} muted loop playsInline preload="none" className="size-full object-cover" />
      {!playing && <span className="absolute right-1.5 bottom-1.5 grid size-7 place-items-center rounded-full bg-card/90 text-ink"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>}
    </button>);
}

type MoveProps = { id: string; images: string[]; alt: string; missing: string; className?: string };
/** A real woman doing the exercise. Without a video it falls back to the drawing, then to the exercise's own photos. */
export function Move(p: MoveProps) {
  const still = useSyncExternalStore(watch, () => matchMedia(query).matches, () => false);
  return CLIPS.has(p.id) ? <Clip id={p.id} alt={p.alt} still={still} className={p.className ?? ""} /> : <Drawn {...p} still={still} />;
}

function Drawn({ id, images, alt, missing, still, className = "" }: MoveProps & { still: boolean }) {
  const m = moves[id];
  const loop = useMemo(() => m && framesOf(m), [m]);
  if (!m) return <Photo {...{ images, alt, missing, className }} />;
  const { frames, times, view } = loop;
  // The second pose shows the exercise best when nothing may move.
  const now = frames[still ? 7 : 0], look = Object.keys(moves).indexOf(id), skin = SKIN[look % 3], top = TOPS[look % TOPS.length];
  const timing = { dur: `${m.secs ?? 3}s`, repeatCount: "indefinite", keyTimes: times.join(";") };
  const line = (k: keyof Frame, stroke: string, strokeWidth: number, opacity?: number) => (
    <path d={now[k]} {...{ stroke, strokeWidth, opacity }}>{!still && <animate attributeName="d" values={frames.map((f) => f[k]).join(";")} {...timing} />}</path>
  );
  const moving = (k: keyof Frame, type: "translate" | "rotate", children: React.ReactNode) => (
    <g transform={`${type}(${now[k]})`}>{!still && <animateTransform attributeName="transform" type={type} values={frames.map((f) => f[k]).join(";")} {...timing} />}{children}</g>
  );
  const bell = <><path d="M-6 0H6" stroke={HAIR} strokeWidth="4" /><path d="M-8 -5V5M8 -5V5" stroke={HAIR} strokeWidth="6" /></>;
  const has = (p: string) => m.props?.some((x) => x === p);
  return (
    <svg viewBox={view} role="img" aria-label={alt} className={`w-full rounded-[1.1rem] ${BG[look % BG.length]} ${className}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-200 129H400" stroke="#2b2327" strokeOpacity=".16" strokeWidth="3" />
      {has("bench") && <path d="M92 95H172M102 95V125M162 95V125" stroke={WOOD} strokeWidth="7" />}
      {has("lowbench") && <path d="M30 96H118M42 96V125M106 96V125" stroke={WOOD} strokeWidth="7" />}
      {has("dips") && <path d="M20 88H74M30 88V125M66 88V125" stroke={WOOD} strokeWidth="7" />}
      {has("chair") && <path d="M68 62V125M68 92H36M36 92V125" stroke={WOOD} strokeWidth="6" />}
      {line("farArm", skin, 8)}{line("farArm", PLUM, 8, 0.25)}{has("bells") && moving("farHand", "translate", bell)}
      {line("farLeg", PLUM, 12)}{!m.front && line("farLeg", "#fff", 12, 0.18)}
      {line("neck", skin, 8)}
      {line("torso", top, m.front ? 24 : 20)}{m.front && line("shoulders", top, 12)}
      {line("nearLeg", PLUM, m.front ? 12 : 13)}
      {moving("head", "translate", moving("turn", "rotate", <>
        <circle cx={m.front ? 0 : -9} cy={m.front ? -13 : -8} r="6" fill={HAIR} /><circle r="11.5" fill={skin} />
        <path d={m.front ? "M-11.5 0A11.5 11.5 0 0 1 11.5 0Q6 -7 0 -7T-11.5 0" : "M-10 6A11.5 11.5 0 0 1 9 -7.5Q-1 -6 -4 1Q-6 5 -10 6"} fill={HAIR} stroke={HAIR} strokeWidth="1.5" /></>))}
      {has("bell") && moving("hands", "translate", bell)}
      {line("nearArm", skin, 9)}{has("bells") && moving("nearHand", "translate", bell)}
    </svg>
  );
}
