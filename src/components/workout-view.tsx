import Link from "next/link";
import type { ReactNode } from "react";
import { translator } from "@/lib/i18n";
import type { Exercise, Lang, Workout } from "@/lib/types";
import { Cover } from "./media";
import { Move } from "./move";
import { Icon, LockPanel, Notice, PageHead } from "./ui";
import { list } from "./workout-bits";

type Props = { workout: Workout; exercises: Record<string, Exercise>; lang: Lang; back: string; backLabel: string; play: string; locked?: boolean; children?: ReactNode };
export function WorkoutView({ workout: w, exercises, lang, back, backLabel, play, locked, children }: Props) {
  const t = translator(lang);
  return (
    <article className="mx-auto max-w-3xl">
      <PageHead title={w.title[lang]} text={w.summary[lang]} back={back} backLabel={backLabel} />
      <div className="mb-5 grid overflow-hidden rounded-[2rem] bg-card sm:grid-cols-2">
      <Cover name={w.type} className="h-52 sm:order-last sm:h-64" />
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 p-6 text-sm sm:self-center">
        {[[t("length"), `${w.minutes} ${t("min")}`], [t("level"), t(w.level)], [t("equipment"), w.equipment.length ? list(w.equipment, t) : t("noEquipment")], [t("focus"), list(w.muscles, t)]].map(([k, v]) => <div key={k}><dt className="text-ink/75">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
      </dl>
      </div>
      {children}
      {(w.type === "prenatal" || w.type === "postnatal") && <div className="mb-5"><Notice>{t("maternityWarn")}</Notice></div>}
      {locked ? <LockPanel t={t} lang={lang} /> : <>
        <Link href={play} className="btn w-full sm:w-auto sm:px-8!">{t("startWorkout")}</Link>
        <h2 className="display mt-8 mb-4 text-2xl">{t("exercises")}</h2>
        <ol className="divide-y divide-line rounded-3xl bg-card px-5">
          {w.items.map((i, n) => {
            const e = exercises[i.exercise];
            return e && (
              <li key={n} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-4 py-5 wrap-anywhere min-[360px]:grid-cols-[6.5rem_minmax(0,1fr)] sm:grid-cols-[11rem_1fr]">
                <Move id={e._id} images={e.images} alt={e.name[lang]} missing={t("noPhoto")} />
                <div><h3 className="font-semibold">{e.name[lang]}</h3>
                  <p className="text-sm text-muted">{i.sets} × {i.secs ? `${i.secs} ${t("sec")}` : `${i.reps} ${t("reps")}`}{i.rest > 0 && `, ${t("rest").toLowerCase()} ${i.rest} ${t("sec")}`}</p>
                  <details className="mt-1 text-sm"><summary className="flex min-h-11 items-center gap-1 font-semibold text-rose">{t("howTo")}<span className="turn"><Icon name="down" size={16} /></span></summary><ol className="list-decimal space-y-1 pl-5">{e.steps[lang].map((s) => <li key={s}>{s}</li>)}</ol></details>
                </div>
              </li>);
          })}
        </ol>
      </>}
    </article>
  );
}
