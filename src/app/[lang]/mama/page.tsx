import type { Metadata } from "next";
import { MamaPage } from "@/components/mama";
import { listPrograms, listWorkouts } from "@/lib/content";
import { translator } from "@/lib/i18n";
import { isMother } from "@/lib/mama";
import type { Lang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/mama">): Promise<Metadata> {
  const t = translator((await params).lang as Lang);
  return { title: t("mother"), description: t("mmText") };
}
export default async function Page() {
  const [workouts, programs] = await Promise.all([listWorkouts(), listPrograms()]);
  return <MamaPage workouts={workouts.filter(isMother)} programs={programs.filter(isMother)} />;
}
