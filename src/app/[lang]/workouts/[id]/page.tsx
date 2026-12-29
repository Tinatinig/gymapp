import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkoutView } from "@/components/workout-view";
import { getWorkout, idsOf, isLocked } from "@/lib/content";
import { translator } from "@/lib/i18n";
import { isMother } from "@/lib/mama";
import type { Lang } from "@/lib/types";

type Props = PageProps<"/[lang]/workouts/[id]">;
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  return { title: (await getWorkout(id))?.workout.title[lang as Lang] };
}
export const generateStaticParams = () => idsOf("workouts");
export default async function Page({ params }: Props) {
  const { lang: l, id } = await params;
  const lang = l as Lang;
  const data = await getWorkout(id);
  if (!data) notFound();
  const mother = isMother(data.workout);
  return <WorkoutView {...data} back={`/${lang}/${mother ? "mama" : "workouts"}`} backLabel={translator(lang)(mother ? "mother" : "workouts")} play={`/${lang}/workouts/${id}/play`} locked={await isLocked(data.workout)} />;
}
