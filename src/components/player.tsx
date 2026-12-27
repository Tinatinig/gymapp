"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { beep, unlockSound } from "@/lib/beep";
import { today } from "@/lib/dates";
import { usePlayerPrefs } from "@/lib/player-prefs";
import { partsOf } from "@/lib/parts";
import { continuesProgram, liftsOf, minutesOf, nextLeft, restBetween, stepsOf, workSecs } from "@/lib/session";
import { update, useStore } from "@/lib/store";
import type { Exercise, Workout } from "@/lib/types";
import { useApp } from "./context";
import { Move } from "./move";
import { Icon } from "./ui";
import { amount, HowTo } from "./workout-bits";

/** Time to put the phone down before the first set. */
const LEAD_SECS = 8;

/** Keeps the phone from locking, because nobody touches it for minutes. */
function useAwake(on: boolean) {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | undefined, gone = false;
    const hold = () => { if (document.visibilityState === "visible") navigator.wakeLock.request("screen").then((l) => { if (gone) l.release(); else lock = l; }).catch(() => {}); };
    hold();
    document.addEventListener("visibilitychange", hold);
    return () => { gone = true; document.removeEventListener("visibilitychange", hold); lock?.release(); };
  }, [on]);
}

/** Counts down to a fixed end time, so it stays right when the browser slows background tabs. */
function Clock({ secs, auto, held, onEnd, label, reps, prev, next, more, endLabel }: {
  secs: number; auto: boolean; /** Waits while the list is open. */ held: boolean; onEnd: () => void; label: string; reps?: string; prev: ReactNode; next: ReactNode; /** Offers extra time. */ more?: boolean; endLabel: string;
}) {
  const { t } = useApp();
  const [left, setLeft] = useState(secs);
  const [on, setOn] = useState(auto);
  const until = useRef(0), main = useRef<HTMLButtonElement>(null);
  // Every step has a new clock; without this the keyboard would start again at the top of the page.
  useEffect(() => { if (document.activeElement === document.body) main.current?.focus({ preventScroll: true }); }, []);
  const remaining = useEffectEvent(() => left);
  const end = useEffectEvent(onEnd);
  useEffect(() => {
    if (!on || held) return;
    until.current = Date.now() + remaining() * 1000;
    const id = setInterval(() => {
      const l = Math.max(0, Math.ceil((until.current - Date.now()) / 1000));
      setLeft(l);
      if (!l) { clearInterval(id); end(); }
    }, 200);
    return () => clearInterval(id);
  }, [on, held]);
  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  return (
    <>
      <div className="my-auto py-2 short:flex short:items-baseline short:gap-4">
        {reps && <p className="display text-[min(24vw,13dvh)] leading-none! tabular-nums landscape:text-8xl short:text-5xl!">{reps} <span className="text-3xl short:text-lg">{t("reps")}</span></p>}
        <p role="timer" aria-label={label} className={`tabular-nums ${reps ? "mt-1.5 text-2xl font-semibold text-white/80" : "display text-[min(30vw,16dvh)] leading-none! landscape:text-8xl short:text-6xl!"}`}>{time}</p>
      </div>
      <div className="grid gap-3 short:flex short:items-center short:gap-1">
        <div className="flex items-center justify-between short:gap-1">
          {prev}
          <button ref={main} className={`grid place-items-center rounded-full transition-transform active:scale-95 short:size-12 ${reps ? "size-16 bg-white/20 hover:bg-white/30" : "size-[4.5rem] bg-white text-plum"}`} aria-label={t(on ? "pause" : left === secs ? "startTimer" : "resume")} onClick={() => { unlockSound(); setOn(!on); }}><Icon name={on ? "pause" : "play"} size={reps ? 28 : 34} /></button>
          {next}
        </div>
        <div className="flex gap-2 short:flex-1">
          {more && <button className="btn-dark flex-1 short:hidden" onClick={() => { until.current += 20_000; setLeft(left + 20); }}>+20 {t("sec")}</button>}
          <button className={`${reps ? "btn min-h-14! bg-white! text-lg text-ink! short:px-3! short:text-sm" : "btn-dark"} flex-1`} onClick={onEnd}>{endLabel}</button>
        </div>
      </div>
    </>
  );
}

/** Weights are noted once at the end, so nothing has to be typed between sets. */
function Weights({ sets, exercises }: { sets: ReturnType<typeof liftsOf>; exercises: Record<string, Exercise> }) {
  const { t, lang } = useApp();
  const before = useStore()?.lifts ?? [];
  const [kg, setKg] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const value = (id: string) => kg[id] ?? String(before.findLast((l) => l.exercise === id)?.kg ?? "");
  function save(e: React.FormEvent) {
    e.preventDefault();
    const lifts = sets.filter((x) => +value(x.exercise) > 0).flatMap((x) => Array.from({ length: x.sets }, () => ({ date: today(), exercise: x.exercise, name: exercises[x.exercise].name, kg: +value(x.exercise), reps: x.reps })));
    update((s) => ({ lifts: [...s.lifts, ...lifts] }));
    setSaved(true);
  }
  if (saved) return <p role="status" className="flex items-center gap-2 font-semibold"><Icon name="check" />{t("saved")}</p>;
  return (
    <form onSubmit={save} className="grid gap-3 rounded-3xl bg-white p-5 text-ink">
      <h2 className="font-semibold">{t("weightUsed")} <span className="font-normal text-muted">({t("optional")})</span></h2>
      {sets.map(({ exercise: id }) => <label key={id} className="flex items-center gap-3"><span className="min-w-0 flex-1">{exercises[id].name[lang]}</span><input className="input w-24!" type="number" inputMode="decimal" min="0" max="300" step="0.5" value={value(id)} onChange={(e) => setKg({ ...kg, [id]: e.target.value })} />{t("kg")}</label>)}
      <button className="btn" disabled={!sets.some((x) => +value(x.exercise) > 0)}>{t("save")}</button>
    </form>
  );
}

type PlayerProps = { workout: Workout; exercises: Record<string, Exercise>; back?: string };
/** Next keeps left pages alive. Every tap on Start begins a new session, going back in the browser returns to the old one, and another length has other sets. */
export function Player(p: PlayerProps) {
  const [prefs] = usePlayerPrefs();
  const { bfcacheId } = useRouter();
  return <Session key={`${bfcacheId} ${prefs.short}`} {...p} />;
}

function Session({ workout: w, exercises, back }: PlayerProps) {
  const { t, lang } = useApp();
  const [prefs, setPrefs] = usePlayerPrefs();
  const items = w.items.filter((i) => exercises[i.exercise]);
  const steps = stepsOf(items, prefs.short), parts = partsOf(items);
  // Before the first set comes a short lead-in, shown like a rest.
  const [idx, setIdx] = useState(-1);
  const [resting, setResting] = useState(true);
  const [finished, setFinished] = useState(false);
  const [done, setDone] = useState<ReadonlySet<number>>(new Set());
  // Looking around must not start a timer by itself.
  const [browsing, setBrowsing] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null), heading = useRef<HTMLHeadingElement>(null);
  const open = (prefs.list || leaving) && !finished;
  useAwake(!finished);

  useEffect(() => { if (finished) heading.current?.focus(); }, [finished]);
  // The player covers the page, so the menus under it must not take the focus.
  useEffect(() => {
    const under = document.querySelectorAll<HTMLElement>("body > header, body > nav");
    under.forEach((e) => { e.inert = true; });
    return () => under.forEach((e) => { e.inert = false; });
  }, []);
  useEffect(() => {
    const d = sheet.current;
    if (!open || !d) return;
    d.showModal();
    d.querySelector("details[open]")?.closest("li")?.scrollIntoView({ block: "nearest" });
    return () => d.close();
  }, [open]);

  const sound = (hz: number) => { if (prefs.sound) beep(hz); };
  const target = nextLeft(steps, done, idx);
  function goTo(n: number) {
    const own = steps.flatMap((s, i) => (s.n === n ? [i] : []));
    setResting(false); setBrowsing(true); setIdx(own.find((i) => !done.has(i)) ?? own[0]);
  }
  function advance(to: number) { sound(880); setResting(false); setBrowsing(false); setIdx(to); }
  function finish(sets: ReadonlySet<number>) {
    const minutes = minutesOf(steps.filter((_, i) => sets.has(i)));
    update((s) => ({
      logs: [...s.logs, { id: crypto.randomUUID(), date: today(), workoutId: w._id, title: w.title, type: w.type, minutes }],
      ...(s.program && continuesProgram(s.program, w) && { program: { ...s.program, done: s.program.done + 1 } }),
    }));
    setDone(sets); setFinished(true); setLeaving(false); setPrefs({ list: false });
  }
  function completeSet() {
    const sets = new Set(done).add(idx);
    sound(660);
    const to = nextLeft(steps, sets, idx);
    if (to < 0) { finish(sets); return; }
    setDone(sets);
    if (restBetween(steps[idx], steps[to])) setResting(true); else advance(to);
  }
  /** Ticks or clears every set of one exercise. */
  function tick(n: number, on: boolean) {
    const sets = new Set(done);
    steps.forEach((s, i) => { if (s.n === n) { if (on) sets.add(i); else sets.delete(i); } });
    setDone(sets);
  }
  const ticked = (n: number) => steps.every((s, i) => s.n !== n || done.has(i));
  function closeList() {
    if (target < 0) { finish(done); return; }
    setLeaving(false); setPrefs({ list: false });
    // The current set was ticked off in the list: rest, then go on with what is left.
    if (!resting && done.has(idx)) setResting(true);
  }

  const backHref = back ?? `/${lang}/workouts/${w._id}`;
  const frame = "day fixed inset-0 z-50 overflow-y-auto overscroll-contain text-white transition-colors duration-500 motion-reduce:transition-none";
  const pad = "px-5 pt-[max(.75rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]";

  if (finished) {
    const lifted = liftsOf(steps, done, (id) => exercises[id].equipment.some((x) => x === "dumbbells" || x === "machines"));
    const sets = [...done].map((i) => steps[i]);
    return (
      <div className={`${frame} bg-rose`}>
        <div className={`${pad} mx-auto grid min-h-full max-w-md content-center gap-7`}>
          <div><h1 ref={heading} tabIndex={-1} className="display text-5xl outline-none">{t("workoutDone")}</h1><p className="mt-3 text-lg">{w.title[lang]}. {t("workoutDoneText")}</p></div>
          <dl className="flex flex-wrap gap-x-9 gap-y-4">{[[minutesOf(sets), t("min")], [new Set(sets.map((s) => s.n)).size, t("exercises").toLowerCase()], [sets.length, t("sets")]].map(([v, k]) => <div key={k} className="flex flex-col-reverse"><dt>{k}</dt><dd className="display text-6xl tabular-nums">{v}</dd></div>)}</dl>
          {lifted.length > 0 && <Weights sets={lifted} exercises={exercises} />}
          <div className="grid gap-2"><Link className="btn min-h-14! bg-white! text-lg text-ink!" href={`/${lang}`}>{t("today")}</Link><Link className="btn-dark" href={`/${lang}/progress`}>{t("seeProgress")}</Link></div>
        </div>
      </div>
    );
  }

  // With everything ticked in the open list there is no next set, so the last one stays behind it.
  const view = steps[resting && target >= 0 ? target : Math.max(idx, 0)];
  if (!view) return null;
  const { item, set, n } = view, ex = exercises[item.exercise];
  // Between two parts on the same treadmill or stairmaster the machine is still moving, so "Rest" would be dangerous advice.
  const last = steps[idx], moving = resting && last && ["treadmill", "stairmaster"].some((x) => [last, view].every((v) => exercises[v.item.exercise].equipment.includes(x)));
  const pause = t(idx < 0 ? "getReady" : moving ? "keepMoving" : "rest");
  const upcoming = steps[nextLeft(steps, new Set(done).add(idx), idx)];
  const round = "grid size-12 shrink-0 place-items-center rounded-full hover:bg-white/15";
  const jump = (to: number, key: "prevExercise" | "nextExercise", icon: "previous" | "following") => {
    const target = items[to];
    return <button className="grid size-16 place-items-center rounded-full hover:bg-white/15 disabled:opacity-35 short:size-12" disabled={!target} aria-label={target ? `${t(key)}: ${exercises[target.exercise].name[lang]}` : t(key)} onClick={() => goTo(to)}><Icon name={icon} size={30} /></button>;
  };
  const part = (k: number) => { const own = steps.flatMap((s, i) => (s.n === k ? [i] : [])); return own.filter((i) => done.has(i)).length / own.length; };
  const controls = { held: open, prev: jump(n - 1, "prevExercise", "previous"), next: jump(n + 1, "nextExercise", "following") };
  return (
    <div className={`${frame} ${resting ? "bg-rose" : "bg-plum"}`} onClick={unlockSound}>
      <div className={`${pad} flex h-dvh flex-col landscape:mx-auto landscape:max-w-7xl short:pb-3!`}>
        <div className="flex items-center gap-1.5">
          {done.size ? <button className={`${round} -ml-2`} aria-label={t("back")} onClick={() => setLeaving(true)}><Icon name="close" /></button> : <Link href={backHref} className={`${round} -ml-2`} aria-label={t("back")}><Icon name="close" /></Link>}
          <div className="flex flex-1 gap-1" role="progressbar" aria-label={w.title[lang]} aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done.size}>
            {items.map((_, k) => <span key={k} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25"><span className="block h-full origin-left rounded-full bg-white transition-transform duration-500" style={{ transform: `scaleX(${part(k)})` }} /></span>)}
          </div>
          <button aria-pressed={prefs.sound} aria-label={t("sound")} className={round} onClick={() => { unlockSound(); setPrefs({ sound: !prefs.sound }); }}><Icon name={prefs.sound ? "sound" : "mute"} /></button>
          <button aria-label={t("showList")} className={`${round} -mr-2`} onClick={() => setPrefs({ list: true })}><Icon name="list" /></button>
        </div>
        <div className="mt-2 flex min-h-0 flex-1 flex-col landscape:grid landscape:grid-cols-[1.8fr_1fr] landscape:grid-rows-[minmax(0,1fr)] landscape:items-center landscape:gap-10 short:grid-cols-[1.15fr_1fr] short:gap-5">
          <div className="-mx-5 aspect-video max-h-[32dvh] min-h-20 landscape:mx-0 landscape:max-h-full"><Move key={ex._id} id={ex._id} images={ex.images} alt={ex.name[lang]} missing={t("noPhoto")} className="aspect-auto! h-full rounded-none! landscape:rounded-3xl!" /></div>
          <div className="flex flex-[1_0_auto] flex-col pt-4 landscape:h-full landscape:min-h-0 landscape:pt-0">
            <div aria-live="polite">
              <h1 className="display text-3xl wrap-anywhere short:text-xl">{resting ? pause : ex.name[lang]}</h1>
              <p className="mt-1 text-lg text-white/85 short:mt-0 short:text-base">{resting ? <>{t("nextUp", { name: ex.name[lang] })}, {amount(item, t)}</> : `${parts ? `${t(`part_${parts[n]}`)}. ` : ""}${t("setOf", { n: set, total: prefs.short ? 1 : item.sets })}`}</p>
            </div>
            {resting ? <Clock key={`r${idx}`} secs={idx < 0 ? LEAD_SECS : restBetween(steps[idx], view)} auto={idx >= 0 || !prefs.own} onEnd={() => advance(target)} label={pause} more endLabel={t("skip")} {...controls} />
              : <Clock key={`w${idx}`} secs={workSecs(item)} auto={!browsing && !prefs.own} onEnd={completeSet} label={ex.name[lang]} reps={item.reps ? String(item.reps) : undefined} endLabel={t("doneSet")} {...controls} />}
            <p className="mt-3 min-h-6 truncate text-center text-sm text-white/80 [@media(max-height:700px)]:hidden">{idx < 0 ? t(w.type === "prenatal" || w.type === "postnatal" ? "maternityWarn" : "safety") : !resting && upcoming && upcoming.n !== n && t("nextUp", { name: exercises[upcoming.item.exercise].name[lang] })}</p>
          </div>
        </div>
      </div>

      <dialog ref={sheet} className="sheet" aria-labelledby="sheet-h" onCancel={(e) => { e.preventDefault(); closeList(); }} onClick={(e) => { if (e.target === e.currentTarget) closeList(); }}>
        {leaving ? <div className="grid gap-2 px-5 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <h2 id="sheet-h" className="display mb-3 text-2xl">{t("stopHere")}</h2>
          <button className="btn min-h-14! text-lg" onClick={closeList}>{t("keepGoing")}</button>
          <button className="btn-quiet min-h-14!" onClick={() => finish(done)}>{t("finishSave", { n: minutesOf([...done].map((i) => steps[i])) })}</button>
          <Link href={backHref} className="inline-flex min-h-12 items-center justify-center font-semibold text-rose">{t("leaveWorkout")}</Link>
        </div> : open && <div className="flex max-h-[88dvh] flex-col">
          <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3"><div><h2 id="sheet-h" className="display text-2xl">{w.title[lang]}</h2><p className="text-sm text-muted">{t("tickOff")}</p></div><button className="-mt-1 -mr-2 grid size-12 shrink-0 place-items-center rounded-full hover:bg-blush" aria-label={t("closeList")} onClick={closeList}><Icon name="close" /></button></div>
          <ul className="flex-1 divide-y divide-line overflow-y-auto overscroll-contain px-5">
            {items.map((i, k) => {
              const e = exercises[i.exercise];
              return (
                <li key={k} className="py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-24 shrink-0"><Move id={e._id} images={e.images} alt={e.name[lang]} missing={t("noPhoto")} /></div>
                    <label className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center justify-between gap-3"><span className="min-w-0"><span className={`block font-semibold ${ticked(k) ? "text-muted line-through" : ""}`}>{e.name[lang]}</span><span className="text-sm text-muted">{prefs.short ? 1 : i.sets} × {amount(i, t)}{part(k) > 0 && part(k) < 1 && `. ${t("doneOf", { n: Math.round(part(k) * (prefs.short ? 1 : i.sets)), total: i.sets })}`}</span></span>
                      <input type="checkbox" className="size-7 shrink-0 accent-sage-deep" checked={ticked(k)} onChange={(v) => tick(k, v.target.checked)} /></label>
                  </div>
                  <HowTo {...{ e, t, lang }} open={k === n} />
                </li>);
            })}
          </ul>
          <div className="grid gap-1 border-t border-line px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button className={`${done.size === steps.length ? "btn" : "btn-quiet"} min-h-14! text-lg`} disabled={!done.size} onClick={() => finish(done)}>{t("finishWorkout")}</button>
          </div>
        </div>}
      </dialog>
    </div>
  );
}
