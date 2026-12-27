"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CLIPS } from "@/lib/media";
import { Photo } from "./ui";

const query = "(prefers-reduced-motion: reduce)";
const watch = (f: () => void) => { const m = matchMedia(query); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };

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
      {!playing && <span className="absolute right-1.5 bottom-1.5 grid size-7 place-items-center rounded-full day bg-card/90 text-ink"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>}
    </button>);
}

type MoveProps = { id: string; images: string[]; alt: string; missing: string; className?: string };
/** A 3D woman doing the exercise, with the working muscles lit up. An exercise added later without a clip shows its own photos. */
export function Move(p: MoveProps) {
  const still = useSyncExternalStore(watch, () => matchMedia(query).matches, () => false);
  return CLIPS.has(p.id) ? <Clip id={p.id} alt={p.alt} still={still} className={p.className ?? ""} /> : <Photo {...p} />;
}
