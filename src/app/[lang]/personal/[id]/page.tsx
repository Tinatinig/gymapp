import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Food } from "@/components/media";
import { MealWeek } from "@/components/meal-week";
import { MakeAnother } from "@/components/personal";
import { Hero, heroPhoto, Notice, Skeleton } from "@/components/ui";
import { WorkoutView } from "@/components/workout-view";
import { translator } from "@/lib/i18n";
import { photoOf } from "@/lib/media";
import { getPersonal } from "@/lib/personal-server";
import type { Lang } from "@/lib/types";
type Props = PageProps<"/[lang]/personal/[id]">;
export default function Page({ params, searchParams }: Props) { return <Suspense fallback={<Skeleton label="Loading" />}><Plan params={params} searchParams={searchParams} /></Suspense>; }

async function Plan({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const { lang: l, id } = await params;
  const lang = l as Lang, t = translator(lang);
  const plan = await getPersonal(id);
  if (!plan) notFound();
  const back = `/${lang}/personal${plan.kind === "meals" ? "?kind=meals" : ""}`;
  const about = (
    <div className="mb-5 grid gap-4">
      {plan.request && <section className="card"><h2 className="font-semibold">{t("pYourRequest")}</h2><p className="mt-1 whitespace-pre-line wrap-anywhere">{plan.request}</p></section>}
      <Notice>{t("pCheck")}</Notice>
      {plan.made && <MakeAnother made={plan.made} />}
    </div>
  );
  if (plan.kind === "workout") return <WorkoutView workout={plan.workout} exercises={plan.exercises} back={back} backLabel={t("madeForYou")} play={`/${lang}/personal/${id}/play`}>{about}</WorkoutView>;
  const day = Number((await searchParams).day) - 1;
  return (
    <div className="studio mx-auto max-w-4xl">
      <Hero photo={<Food eager id={photoOf(plan.recipes[plan.days[0]?.dinner] ?? { _id: "" }, "dinner")} className={heroPhoto} />} title={plan.title[lang]} text={plan.summary[lang]} back={back} backLabel={t("madeForYou")} />
      <div className="mt-5">{about}</div>
      <MealWeek days={plan.days} portion={plan.portion ?? 1} recipes={plan.recipes} swap={{ source: "personal", id }} startDay={plan.days[day] ? day : 0} />
    </div>
  );
}
