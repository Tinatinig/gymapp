import { notFound, redirect } from "next/navigation";
import { Player } from "@/components/player";
import { getWorkout, idsOf, isLocked } from "@/lib/content";
export const generateStaticParams = () => idsOf("workouts");
export default async function Page({ params }: PageProps<"/[lang]/workouts/[id]/play">) {
  const { lang, id } = await params;
  const data = await getWorkout(id);
  if (!data) notFound();
  if (await isLocked(data.workout)) redirect(`/${lang}/workouts/${id}`);
  return <Player {...data} />;
}
