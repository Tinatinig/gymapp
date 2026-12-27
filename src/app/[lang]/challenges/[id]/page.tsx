import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChallengeView } from "@/components/challenges";
import { Skeleton } from "@/components/ui";
import { getChallenge } from "@/lib/challenge-server";
import { CHALLENGES, findChallenge } from "@/lib/challenges";
import { listWorkouts } from "@/lib/content";
import type { Lang } from "@/lib/types";

type Props = PageProps<"/[lang]/challenges/[id]">;
export const generateStaticParams = () => CHALLENGES.map(({ id }) => ({ id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  return { title: findChallenge(id)?.title[lang as Lang] };
}
export default function Page({ params }: Props) { return <Suspense fallback={<Skeleton label="Loading" />}><Mine params={params} /></Suspense>; }

async function Mine({ params }: Pick<Props, "params">) {
  const c = findChallenge((await params).id);
  if (!c) notFound();
  const [mine, workouts] = await Promise.all([getChallenge(c), listWorkouts()]);
  return <ChallengeView c={c} {...mine} workouts={workouts.filter((w) => mine.days.includes(w._id))} />;
}
