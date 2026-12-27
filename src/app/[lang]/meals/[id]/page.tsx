import { notFound } from "next/navigation";
import { Food } from "@/components/media";
import { MealWeek } from "@/components/meal-week";
import { Hero, heroPhoto, LockPanel } from "@/components/ui";
import { getMealPlan, idsOf, isLocked, listMealPlans } from "@/lib/content";
import { translator } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
export const generateStaticParams = () => idsOf("mealPlans");
export default async function Page({ params }: PageProps<"/[lang]/meals/[id]">) {
  const { lang: l, id } = await params;
  const lang = l as Lang, t = translator(lang);
  const [data, cards] = await Promise.all([getMealPlan(id), listMealPlans()]);
  if (!data) notFound();
  const { plan, recipes } = data, card = cards.find((c) => c._id === id);
  return (
    <div className="mx-auto max-w-4xl">
      <Hero photo={<Food eager id={card?.photo} className={heroPhoto} />} title={plan.title[lang]} text={plan.summary[lang]} back={`/${lang}/meals`} backLabel={t("meals")} />
      <div className="mt-6">{(await isLocked(plan)) ? <LockPanel t={t} lang={lang} /> : <MealWeek days={plan.days} portion={plan.portion} recipes={recipes} goal={plan.goal} swap={{ source: "library", id }} />}</div>
    </div>
  );
}
