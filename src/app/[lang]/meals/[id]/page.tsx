import { notFound } from "next/navigation";
import { MealWeek } from "@/components/meal-week";
import { LockPanel, PageHead } from "@/components/ui";
import { getMealPlan, isLocked } from "@/lib/content";
import { translator } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
export default async function Page({ params }: PageProps<"/[lang]/meals/[id]">) {
  const { lang: l, id } = await params;
  const lang = l as Lang, t = translator(lang);
  const data = await getMealPlan(id);
  if (!data) notFound();
  const { plan, recipes } = data;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title={plan.title[lang]} text={plan.summary[lang]} back={`/${lang}/meals`} backLabel={t("meals")} />
      {isLocked(plan) ? <LockPanel t={t} lang={lang} /> : <MealWeek days={plan.days} portion={plan.portion} recipes={recipes} />}
    </div>
  );
}
