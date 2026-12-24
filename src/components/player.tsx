"use client";
import Link from "next/link";
import { useEffect, useEffectEvent, useLayoutEffect, useState } from "react";
import { today } from "@/lib/dates";
import { update, type Lift } from "@/lib/store";
import type { Exercise, Workout } from "@/lib/types";
import { useApp } from "./context";
import { RingDays } from "./cycle-ring";
import { Cover } from "./media";
import { Move } from "./move";
import { Icon, Notice } from "./ui";

/** Counts down to a fixed end time, so it stays right when the browser slows background tabs. */
function Timer({ secs, auto, onEnd, label }: { secs: number; auto: boolean; onEnd: () => void; label: string }) {
  const { t } = useApp();
  const [left, setLeft] = useState(secs);
  const [on, setOn] = useState(auto);
  const remaining = useEffectEvent(() => left);
  const end = useEffectEvent(onEnd);
  useEffect(() => {
    if (!on) return;
    const until = Date.now() + remaining() * 1000;
    const id = setInterval(() => {
      const l = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setLeft(l);
      if (!l) { clearInterval(id); end(); }
    }, 200);
    return () => clearInterval(id);
  }, [on]);
  return (
    <div className="text-center">
      <p role="timer" aria-label={label} className="display text-7xl tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p>
      <div className="mt-4 flex justify-center gap-3">
        <button className="btn min-h-14! min-w-40 text-lg" onClick={() => setOn(!on)}>{t(on ? "pause" : left === secs ? "startTimer" : "resume")}</button>
        <button className="btn-quiet min-h-14!" onClick={onEnd}>{t("skip")}</button>
      </div>
    </div>
  );
}

export function Player({ workout: w, exercises, back }: { workout: Workout; exercises: Record<string, Exercise>; back?: string }) {
  const { t, lang } = useApp();
  const steps = w.items.filter((i) => exercises[i.exercise]).flatMap((item) => Array.from({ length: item.sets }, (_, n) => ({ item, set: n + 1, ex: exercises[item.exercise] })));
  const [idx, setIdx] = useState(0);
  const [resting, setResting] = useState(false);
  const [kg, setKg] = useState<Record<string, string>>({});
  const [lifts, setLifts] = useState<Lift[]>([]);
  const finished = idx >= steps.length;

  // Pages stay mounted when you leave them; a finished session should start fresh next time.
  useLayoutEffect(() => finished ? () => { setIdx(0); setResting(false); setLifts([]); } : undefined, [finished]);

  function advance() { setResting(false); setIdx(idx + 1); window.scrollTo(0, 0); }
  function completeSet() {
    const { item, ex } = steps[idx];
    const load = Number(kg[ex._id]);
    const next = ex.equipment.includes("dumbbells") && item.reps && load > 0 && load <= 300 ? [...lifts, { date: today(), exercise: ex._id, name: ex.name, kg: load, reps: item.reps }] : lifts;
    setLifts(next);
    if (idx + 1 < steps.length) { if (item.rest) setResting(true); else advance(); return; }
    update((s) => {
      const p = s.program;
      const counts = p && p.done < p.week.length * p.weeks && p.week[p.done % p.week.length] === w._id;
      return {
        logs: [...s.logs, { id: crypto.randomUUID(), date: today(), workoutId: w._id, title: w.title, type: w.type, minutes: w.minutes }],
        lifts: [...s.lifts, ...next], ...(counts && { program: { ...p, done: p.done + 1 } }),
      };
    });
    advance();
  }

  if (finished) return (
    <div className="mx-auto grid max-w-md justify-items-center gap-4 py-8 text-center">
      <div className="relative w-56"><Cover name="stretching" className="absolute inset-[13%] h-[74%] w-[74%]! rounded-full" /><svg viewBox="0 0 200 200" aria-hidden="true" className="relative"><RingDays length={28} periodLength={5} day={28} grow /></svg></div>
      <h1 className="display text-4xl">{t("workoutDone")}</h1><p className="text-muted">{t("workoutDoneText")}</p>
      <div className="flex flex-wrap justify-center gap-3"><Link className="btn" href={`/${lang}`}>{t("today")}</Link><Link className="btn-quiet" href={`/${lang}/progress`}>{t("seeProgress")}</Link></div>
    </div>
  );

  const { item, set, ex } = steps[idx];
  const after = steps[idx + 1], shown = resting && after ? after.ex : ex;
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 flex items-center gap-3">
        <Link href={back ?? `/${lang}/workouts/${w._id}`} aria-label={t("back")} className="grid size-11 place-items-center rounded-full hover:bg-blush"><Icon name="back" /></Link>
        <div className="h-1.5 flex-1 rounded-full bg-line" role="progressbar" aria-label={w.title[lang]} aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={idx}><div className="h-full rounded-full bg-rose" style={{ width: `${(idx / steps.length) * 100}%` }} /></div>
      </div>
      {idx === 0 && !resting && (w.type === "prenatal" || w.type === "postnatal") && <div className="mb-3"><Notice>{t("maternityWarn")}</Notice></div>}
      <Move key={shown._id} id={shown._id} images={shown.images} alt={shown.name[lang]} missing={t("noPhoto")} className="mx-auto max-w-[calc(38vh*16/9)]" />
      <div className="mt-5 grid gap-5">
        {resting ? <><div className="text-center"><h1 className="display text-3xl">{t("rest")}</h1><p className="text-muted">{t("nextUp", { name: after.ex.name[lang] })}</p></div><Timer key={`r${idx}`} secs={item.rest} auto onEnd={advance} label={t("rest")} /></> : <>
          <div className="text-center"><h1 className="display text-3xl">{ex.name[lang]}</h1><p className="text-muted">{t("setOf", { n: set, total: item.sets })}</p></div>
          {item.secs ? <Timer key={`w${idx}`} secs={item.secs} auto={idx > 0} onEnd={completeSet} label={ex.name[lang]} /> : <>
            <p className="display text-center text-6xl">{item.reps} <span className="text-2xl text-muted">{t("reps")}</span></p>
            {ex.equipment.includes("dumbbells") && <label className="mx-auto flex items-center gap-3 text-sm">{t("weightUsed")} ({t("optional")})<input className="input w-24!" type="number" inputMode="decimal" min="0" max="300" step="0.5" value={kg[ex._id] ?? ""} onChange={(e) => setKg({ ...kg, [ex._id]: e.target.value })} />{t("kg")}</label>}
            <button className="btn min-h-14! w-full text-lg sm:mx-auto sm:max-w-xs" onClick={completeSet}>{t("doneSet")}</button></>}
          <ol className="card list-decimal space-y-2 pl-9! marker:font-semibold marker:text-rose">{ex.steps[lang].map((s) => <li key={s}>{s}</li>)}</ol>
          <p className="text-center text-sm text-muted">{t("safety")}</p>
        </>}
      </div>
    </div>
  );
}
