"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { unlockSound } from "@/lib/beep";
import { usePlayerPrefs } from "@/lib/player-prefs";
import { minutesOf, stepsOf } from "@/lib/session";
import type { Exercise, Workout } from "@/lib/types";
import { useApp } from "./context";
import { WorkoutPhoto } from "./media";
import { Move } from "./move";
import { Hero, heroPhoto, Icon, LockPanel, Notice } from "./ui";
import { list } from "./workout-bits";

type Props = { workout: Workout; exercises: Record<string, Exercise>; back: string; backLabel: string; play: string; locked?: boolean; children?: ReactNode };
export function WorkoutView({ workout: w, exercises, back, backLabel, play, locked, children }: Props) {
  const { t, lang } = useApp();
  const [prefs, setPrefs] = usePlayerPrefs();
  const items = w.items.filter((i) => exercises[i.exercise]);
  const minutes = (short: boolean) => minutesOf(stepsOf(items, short));
  // Sound is allowed only after a tap, and this is the last one before a hands-free session.
  const start = (own: boolean) => { unlockSound(); setPrefs({ list: own, own }); };
  return (
    <article className="studio mx-auto max-w-4xl max-md:pb-20">
      <Hero photo={<WorkoutPhoto w={w} className={heroPhoto} />} title={w.title[lang]} text={w.summary[lang]} back={back} backLabel={backLabel} />
      <dl className="my-5 grid grid-cols-3 gap-4 wrap-anywhere">
        {[...(locked ? [[t("length"), `${w.minutes} ${t("min")}`]] : []), [t("level"), t(w.level)], [t("equipment"), w.equipment.length ? list(w.equipment, t) : t("noEquipment")], [t("focus"), list(w.muscles, t)]].map(([k, v]) => <div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
      </dl>
      {children}
      {(w.type === "prenatal" || w.type === "postnatal") && <div className="mb-5"><Notice>{t("maternityWarn")}</Notice></div>}
      {locked ? <LockPanel t={t} lang={lang} /> : <>
        <div role="group" aria-label={t("length")} className="grid grid-cols-2 gap-1 rounded-full bg-[#f3efee] p-1">
          {[false, true].map((short) => <button key={String(short)} aria-pressed={prefs.short === short} onClick={() => setPrefs({ short })} className="min-h-12 rounded-full px-3 text-sm leading-tight font-semibold text-muted aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-[0_2px_8px_rgb(42_26_34/.12)]">{t(short ? "shortSession" : "fullSession")}, {minutes(short)} {t("min")}</button>)}
        </div>
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 flex gap-2 border-t border-line bg-white px-4 py-3 md:sticky md:top-4 md:bottom-auto md:mt-4 md:border-0 md:bg-transparent md:p-0">
          <Link href={play} onClick={() => start(false)} className="btn min-h-14! flex-1 text-lg md:max-w-sm"><Icon name="play" />{t("startTimer")}</Link>
          <Link href={play} onClick={() => start(true)} className="btn-quiet min-h-14!">{t("ownPace")}</Link>
        </div>
        <h2 className="display mt-9 mb-2 text-3xl">{t("exercises")}</h2>
        <ol className="divide-y divide-line">
          {items.map((i, n) => {
            const e = exercises[i.exercise];
            return (
              <li key={n} className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-start gap-4 py-4 wrap-anywhere sm:grid-cols-[13rem_1fr]">
                <Move id={e._id} images={e.images} alt={e.name[lang]} missing={t("noPhoto")} />
                <div><h3 className="text-lg leading-snug font-semibold">{e.name[lang]}</h3>
                  <p className="text-muted">{prefs.short ? 1 : i.sets} × {i.secs ? `${i.secs} ${t("sec")}` : `${i.reps} ${t("reps")}`}{i.rest > 0 && `, ${t("rest").toLowerCase()} ${i.rest} ${t("sec")}`}</p>
                  <details className="text-sm"><summary className="flex min-h-11 items-center gap-1 font-semibold text-rose">{t("howTo")}<span className="turn"><Icon name="down" size={16} /></span></summary><ol className="list-decimal space-y-1 pl-5">{e.steps[lang].map((s) => <li key={s}>{s}</li>)}</ol></details>
                </div>
              </li>);
          })}
        </ol>
      </>}
    </article>
  );
}
