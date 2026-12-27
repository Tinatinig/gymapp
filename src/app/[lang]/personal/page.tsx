import { Suspense } from "react";
import { Personal } from "@/components/personal";
import { Skeleton } from "@/components/ui";
import { listPrograms, listWorkouts } from "@/lib/content";
import { translator } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
export default async function Page({ params }: PageProps<"/[lang]/personal">) {
  const t = translator((await params).lang as Lang);
  const [workouts, programs] = await Promise.all([listWorkouts(), listPrograms()]);
  return <Suspense fallback={<Skeleton label={t("loading")} />}><Personal workouts={workouts} programs={programs} /></Suspense>;
}
