import { notFound } from "next/navigation";
import { ProgramActions } from "@/components/program-actions";
import { LockPanel, Notice, PageHead } from "@/components/ui";
import { WorkoutCard } from "@/components/workout-bits";
import { getProgram, idsOf, isLocked, listWorkouts } from "@/lib/content";
import { translator } from "@/lib/i18n";
import { isMother } from "@/lib/mama";
import type { Lang } from "@/lib/types";
export const generateStaticParams = () => idsOf("programs");
export default async function Page({ params }: PageProps<"/[lang]/programs/[id]">) {
  const { lang: l, id } = await params;
  const lang = l as Lang, t = translator(lang);
  const data = await getProgram(id);
  if (!data) notFound();
  const { program: p, workouts } = data, mother = isMother(p), shut = await isLocked(p);
  // A locked program shows which sessions it has, not what is in them.
  const week = shut ? Object.fromEntries((await listWorkouts()).map((w) => [w._id, w])) : workouts;
  return (
    <>
      <PageHead title={p.title[lang]} text={p.summary[lang]} back={`/${lang}/${mother ? "mama" : "workouts"}`} backLabel={t(mother ? "mother" : "workouts")} />
      <p className="-mt-3 mb-5 font-medium">{p.weeks} {t("weeks")}, {t("perWeek", { n: p.week.length })}, {t(p.level).toLowerCase()}</p>
      {mother && <div className="mb-5"><Notice>{t("maternityWarn")}</Notice></div>}
      {shut ? <LockPanel t={t} lang={lang} mama={mother} /> : <>
        <ProgramActions program={{ id: p._id, title: p.title, week: p.week, weeks: p.weeks, done: 0 }} />
        {["machines", "weights"].includes(p.type) && p.weeks > 2 && <section className="card mt-6" aria-labelledby="progress"><h2 id="progress" className="display text-xl">{t("howProgress")}</h2>
          <ul className="mt-2 grid gap-2"><li>{t("weekFirst")}</li><li>{t("weekMiddle", { n: p.weeks - 1 })}</li><li>{t("weekLast", { n: p.weeks })}</li></ul></section>}
      </>}
      <h2 className="display mt-8 mb-4 text-2xl">{t("eachWeek")}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{p.week.map((w, i) => week[w] && <WorkoutCard key={i} w={week[w]} locked={shut} lang={lang} t={t} note={t("day", { n: i + 1 })} />)}</div>
    </>
  );
}
