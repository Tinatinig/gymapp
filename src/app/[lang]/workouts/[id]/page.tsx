import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LockPanel, Notice, PageHead, Photo } from "@/components/ui";
import { list } from "@/components/workout-bits";
import { getWorkout, isLocked } from "@/lib/content";
import { translator } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

type Props = PageProps<"/[lang]/workouts/[id]">;
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  return { title: (await getWorkout(id))?.workout.title[lang as Lang] };
}
export default async function Page({ params }: Props) {
  const { lang: l, id } = await params;
  const lang = l as Lang, t = translator(lang);
  const data = await getWorkout(id);
  if (!data) notFound();
  const { workout: w, exercises } = data;
  return (
    <article className="mx-auto max-w-3xl">
      <PageHead title={w.title[lang]} text={w.summary[lang]} back={`/${lang}/workouts`} backLabel={t("workouts")} />
      <dl className="mb-5 flex flex-wrap gap-x-8 gap-y-3 text-sm">
        {[[t("length"), `${w.minutes} ${t("min")}`], [t("level"), t(w.level)], [t("equipment"), w.equipment.length ? list(w.equipment, t) : t("noEquipment")], [t("focus"), list(w.muscles, t)]].map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
      </dl>
      {(w.type === "prenatal" || w.type === "postnatal") && <div className="mb-5"><Notice>{t("maternityWarn")}</Notice></div>}
      {isLocked(w) ? <LockPanel t={t} lang={lang} /> : <>
        <Link href={`/${lang}/workouts/${id}/play`} className="btn w-full sm:w-auto">{t("startWorkout")}</Link>
        <h2 className="display mt-8 mb-4 text-2xl">{t("exercises")}</h2>
        <ol className="grid gap-3">
          {w.items.map((i, n) => {
            const e = exercises[i.exercise];
            return e && (
              <li key={n} className="card grid grid-cols-[6.5rem_1fr] items-start gap-4 sm:grid-cols-[11rem_1fr]">
                <Photo images={e.images} alt={e.name[lang]} missing={t("noPhoto")} />
                <div><h3 className="font-semibold">{e.name[lang]}</h3>
                  <p className="text-sm text-muted">{i.sets} × {i.secs ? `${i.secs} ${t("sec")}` : `${i.reps} ${t("reps")}`}{i.rest > 0 && `, ${t("rest").toLowerCase()} ${i.rest} ${t("sec")}`}</p>
                  <details className="mt-1 text-sm"><summary className="flex min-h-11 items-center font-semibold text-rose">{t("howTo")}</summary><ol className="list-decimal space-y-1 pl-5">{e.steps[lang].map((s) => <li key={s}>{s}</li>)}</ol></details>
                </div>
              </li>);
          })}
        </ol>
      </>}
    </article>
  );
}
