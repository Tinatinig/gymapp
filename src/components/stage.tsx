"use client";
import Link from "next/link";
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { NEWS } from "@/content/feed";
import { barred, CHALLENGES, type Challenge } from "@/lib/challenges";
import type { State } from "@/lib/store";
import { useApp } from "./context";
import { turn } from "./feed";
import { Cover } from "./media";
import { Icon } from "./ui";
import { Swell } from "./waves";

/** How many news the stage shows. The feed further down shows the rest. */
export const ON_STAGE = 3;

/** Copies of the last and first slides around the row, so it can go round without an end. */
const EXTRA = 2;

const wave = <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10"><Swell /><div className="h-6 bg-current sm:h-12" /></div>;

/** A photo beside its text on plum. The photo has to fill its half: `absolute inset-0 h-full`. */
export const PhotoSlide = ({ photo, title, children }: { photo: ReactNode; title: string; children: ReactNode }) => (
  <article className="relative isolate grid overflow-hidden grid-rows-[1fr_auto] bg-plum text-white md:grid-cols-2 md:grid-rows-1">
    <div aria-hidden="true" className="contents text-rose-panel">{wave}</div>
    <div className="relative min-h-36 md:order-last">{photo}</div>
    <div className="flex flex-col items-start justify-center px-5 pt-4 pb-13 sm:px-10 md:px-14"><h2 className="display text-3xl sm:text-5xl">{title}</h2>{children}</div>
  </article>
);
export const slidePhoto = "absolute inset-0 h-full", slideButton = "btn bg-white! text-[#250b30]!";

/** The top of the main page: `first`, then news and challenges in turns. It moves on by itself until she stops it. */
export function Stage({ s: state, day, first }: { s: State; day: number; first: ReactNode }) {
  const { t, lang } = useApp();
  const row = useRef<HTMLUListElement>(null), [at, setAt] = useState(0), [paused, setPaused] = useState(false);
  const drag = useRef<{ x: number; left: number; from: number; moved: boolean } | null>(null), touching = useRef(false), rest = useRef(0);
  const news = turn(NEWS, day).slice(0, ON_STAGE).map((n) => (
    <article key={n.id} className="relative isolate grid overflow-hidden content-center gap-x-10 gap-y-3 bg-rose-panel px-5 pt-6 pb-12 text-white sm:px-10 md:grid-cols-2 md:items-center md:px-14">
      <div aria-hidden="true" className="contents text-plum">{wave}</div>
      <p><span className="display block text-6xl tabular-nums sm:text-8xl lg:text-[8.5rem]">{n.big}</span><span className="text-lg font-semibold sm:text-2xl">{n.unit[lang]}</span></p>
      <div><h2 className="display text-2xl sm:text-4xl">{n.title[lang]}</h2><p className="mt-2 sm:mt-4 sm:text-lg">{n.text[lang]}</p>
        <a href={n.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-2 sm:mt-2">{t("fSource", { name: n.source })}</a></div>
    </article>));
  const challenge = (c: Challenge) => (
    <PhotoSlide key={c.id} photo={<Cover name={c.cover} className={slidePhoto} />} title={c.title[lang]}>
      <p className="mt-2 sm:mt-4 sm:text-lg">{c.text[lang]}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 sm:mt-7"><Link href={`/${lang}/challenges/${c.id}`} className={slideButton}>{t("fSee")}</Link>
        <p><span className="display text-2xl tabular-nums sm:text-3xl">{c.price ?? t("chFree")}</span>{c.price && ` ${t("chOnce")}`}</p></div>
    </PhotoSlide>);
  // Only challenges that suit her and that she is not doing already.
  const open = CHALLENGES.filter((c) => !barred(c, state.profile) && !state.challenges.some((a) => a.id === c.id));
  const challenges = [...open.filter((c) => c.price), ...turn(open.filter((c) => !c.price), day).slice(0, 1)].map(challenge);
  const slides = [first, ...news.flatMap((n, i) => [n, challenges[i]]).filter(Boolean)];
  const n = slides.length, all = [...slides.slice(-EXTRA), ...slides, ...slides.slice(0, EXTRA)];

  // Places in the row, copies included. The first real slide is at EXTRA.
  const step = (el: HTMLElement) => (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
  const place = (el: HTMLElement) => Math.round(el.scrollLeft / step(el));
  /** From a copy, jumps to the same slide in the middle. Both look the same, so nobody sees it. */
  function wrap(el: HTMLElement) {
    const p = place(el), by = p < EXTRA ? n : p >= n + EXTRA ? -n : 0;
    if (by) el.scrollTo({ left: el.scrollLeft + by * step(el), behavior: "instant" });
  }
  const scroll = (el: HTMLElement, p: number) => el.scrollTo({ left: p * step(el), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  function move(by: number) { const el = row.current; if (el) { wrap(el); scroll(el, place(el) + by); } }
  const go = (i: number) => row.current && scroll(row.current, i + EXTRA);
  function settle(el: HTMLElement) {
    clearTimeout(rest.current);
    rest.current = window.setTimeout(() => { if (touching.current || drag.current) return; el.style.scrollSnapType = ""; wrap(el); }, 160);
  }
  useLayoutEffect(() => {
    const el = row.current;
    if (el) el.scrollTo({ left: EXTRA * step(el), behavior: "instant" });
    return () => clearTimeout(rest.current);
  }, []);

  // Touch scrolls by itself. A mouse needs help to drag.
  const mouse = {
    onPointerDown: (e: PointerEvent<HTMLUListElement>) => { const el = e.currentTarget; if (e.pointerType === "mouse" && e.button === 0) { wrap(el); drag.current = { x: e.clientX, left: el.scrollLeft, from: place(el), moved: false }; } },
    onPointerMove: (e: PointerEvent<HTMLUListElement>) => {
      const d = drag.current, el = e.currentTarget;
      if (!d) return;
      const by = e.clientX - d.x;
      // Taking the pointer also keeps the link under it from opening after a drag.
      if (!d.moved) { if (Math.abs(by) < 6) return; d.moved = true; el.setPointerCapture(e.pointerId); el.style.scrollSnapType = "none"; }
      el.scrollTo({ left: d.left - by, behavior: "instant" });
    },
    onPointerUp: (e: PointerEvent<HTMLUListElement>) => {
      const d = drag.current, by = d ? e.clientX - d.x : 0;
      drag.current = null;
      if (d?.moved) { scroll(e.currentTarget, d.from + (Math.abs(by) > 50 ? -Math.sign(by) : 0)); settle(e.currentTarget); }
    },
    onPointerCancel: (e: PointerEvent<HTMLUListElement>) => { drag.current = null; settle(e.currentTarget); },
    // A press that left the row before it became a drag.
    onPointerLeave: () => { if (!drag.current?.moved) drag.current = null; },
  };
  const keys = (e: KeyboardEvent) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); move(by); } };
  const round = "grid size-11 shrink-0 place-items-center rounded-full hover:bg-blush";
  return (
    <section aria-label={t("stage")} className="stage" data-paused={paused || undefined} onKeyDown={keys}>
      <ul ref={row} className="stage-row" {...mouse} onDragStart={(e) => e.preventDefault()}
        onTouchStart={() => { touching.current = true; }} onTouchEnd={(e) => { touching.current = false; settle(e.currentTarget); }} onTouchCancel={(e) => { touching.current = false; settle(e.currentTarget); }}
        onScroll={(e) => { setAt((place(e.currentTarget) - EXTRA + n) % n); settle(e.currentTarget); }}>
        {all.map((s, i) => <li key={i} inert={i < EXTRA || i >= n + EXTRA}>{s}</li>)}
      </ul>
      <div className="mt-2 flex items-center gap-1">
        <button type="button" aria-label={t(paused ? "stPlay" : "stPause")} onClick={() => setPaused(!paused)} className={`${round} motion-reduce:hidden`}><Icon name={paused ? "play" : "pause"} size={20} /></button>
        <div className="flex flex-1 gap-1.5">
          {slides.map((_, i) => <button key={i} type="button" aria-label={t("stGo", { n: i + 1, total: slides.length })} aria-current={i === at || undefined} onClick={() => go(i)} className="flex h-11 flex-1 items-center">
            <span className="h-1.5 w-full overflow-hidden rounded-full bg-edge">{i === at && <span className="stage-bar block h-full rounded-full bg-rose" onAnimationEnd={() => move(1)} />}</span></button>)}
        </div>
        {([[-1, "back", "fBack"], [1, "forward", "fNext"]] as const).map(([by, icon, label]) => <button key={icon} type="button" aria-label={t(label)} onClick={() => move(by)} className={`${round} max-md:hidden`}><Icon name={icon} /></button>)}
      </div>
    </section>
  );
}
