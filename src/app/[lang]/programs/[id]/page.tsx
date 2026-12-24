import { notFound } from "next/navigation";
import { ProgramActions } from "@/components/program-actions";
import { LockPanel, PageHead } from "@/components/ui";
import { WorkoutCard } from "@/components/workout-bits";
import { getProgram, isLocked } from "@/lib/content";
import { translator } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
export default async function Page({ params }: PageProps<"/[lang]/programs/[id]">) {
  const { lang: l, id } = await params;
  const lang = l as Lang, t = translator(lang);
  const data = await getProgram(id);
  if (!data) notFound();
  const { program: p, workouts } = data;
  return (
    <>
      <PageHead title={p.title[lang]} text={p.summary[lang]} back={`/${lang}/programs`} backLabel={t("programs")} />
      <p className="-mt-3 mb-5 font-medium">{p.weeks} {t("weeks")}, {t("perWeek", { n: p.week.length })}, {t(p.level).toLowerCase()}</p>
      {isLocked(p) ? <LockPanel t={t} lang={lang} /> : <>
        <ProgramActions program={{ id: p._id, title: p.title, week: p.week, weeks: p.weeks, done: 0 }} />
        <h2 className="display mt-8 mb-4 text-2xl">{t("eachWeek")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{p.week.map((w, i) => workouts[w] && <WorkoutCard key={i} w={workouts[w]} lang={lang} t={t} note={`${i + 1}. ${workouts[w].minutes} ${t("min")}`} />)}</div>
      </>}
    </>
  );
}
