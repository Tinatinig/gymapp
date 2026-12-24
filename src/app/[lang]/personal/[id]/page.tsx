import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MealWeek } from "@/components/meal-week";
import { Notice, PageHead, Skeleton } from "@/components/ui";
import { WorkoutView } from "@/components/workout-view";
import { translator } from "@/lib/i18n";
import { getPersonal } from "@/lib/personal-server";
import type { Lang } from "@/lib/types";
type Props = PageProps<"/[lang]/personal/[id]">;
export default function Page({ params }: Props) { return <Suspense fallback={<Skeleton label="Loading" />}><Plan params={params} /></Suspense>; }

async function Plan({ params }: Pick<Props, "params">) {
  const { lang: l, id } = await params;
  const lang = l as Lang, t = translator(lang);
  const plan = await getPersonal(id);
  if (!plan) notFound();
  const back = `/${lang}/personal${plan.kind === "meals" ? "?kind=meals" : ""}`;
  const about = (
    <div className="mb-5 grid gap-4">
      <section className="card"><h2 className="font-semibold">{t("pYourRequest")}</h2><p className="mt-1 whitespace-pre-line wrap-anywhere">{plan.request}</p></section>
      <Notice>{t("pCheck")}</Notice>
    </div>
  );
  if (plan.kind === "workout") return <WorkoutView workout={plan.workout} exercises={plan.exercises} lang={lang} back={back} backLabel={t("madeForYou")} play={`/${lang}/personal/${id}/play`}>{about}</WorkoutView>;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title={plan.title} text={plan.summary} back={back} backLabel={t("madeForYou")} />
      {about}
      <MealWeek days={plan.days} portion={1} recipes={plan.recipes} />
    </div>
  );
}
