"use client";
import Link from "next/link";
import { useState } from "react";
import type { PlanCard } from "@/lib/content";
import { calories, type Profile } from "@/lib/plan";
import { useStore } from "@/lib/store";
import { GOALS } from "@/lib/types";
import { useApp } from "./context";
import { Choices, Icon, PageHead } from "./ui";
import { list } from "./workout-bits";

const fits = (p: PlanCard, profile: Profile) =>
  (profile.diet === "any" || p.diet === "vegan" || p.diet === profile.diet) && !p.allergens.some((a) => profile.allergies.includes(a)) &&
  p.goal === (profile.goal === "flexibility" ? "maintain" : profile.goal) && (p.goal !== "lose" || calories(profile) !== null);

export function MealPlans({ plans }: { plans: PlanCard[] }) {
  const { t, lang, unlocked } = useApp();
  const profile = useStore()?.profile ?? null;
  const [goal, setGoal] = useState<string>("all");
  const kcal = profile && calories(profile);
  // Weight-loss plans are not offered to minors or around pregnancy.
  const shown = plans.filter((p) => !(p.goal === "lose" && profile && kcal === null)).filter((p) => goal === "all" || p.goal === goal).sort((a, b) => +a.premium - +b.premium);
  return (
    <>
      <PageHead title={t("meals")} text={t("mealsText")} />
      {profile && <section className="card mb-6 bg-sage!"><h2 className="text-sm font-semibold">{t("dailyEstimate")}</h2>{kcal ? <><p className="display text-3xl">{kcal} {t("kcal")}</p><p className="mt-1 text-sm">{t("dailyEstimateText")}</p></> : <p className="mt-1">{t("noEstimate")}</p>}</section>}
      <Choices hideLabel label={t("obGoal")} value={goal} onChange={setGoal} options={[{ value: "all", label: t("all") }, ...GOALS.map((value) => ({ value: value as string, label: t(value) }))]} />
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {shown.map((p) => {
          const avoid = p.allergens.filter((a) => profile?.allergies.includes(a));
          return (
            <Link key={p._id} href={`/${lang}/meals/${p._id}`} className="card flex flex-col gap-2 hover:bg-blush/50">
              <span className="flex flex-wrap items-center justify-between gap-2"><span className="tag">{t(p.diet)}</span>{p.premium && !unlocked && <span className="flex items-center gap-1 text-sm text-muted"><Icon name="lock" size={16} />{t("premium")}</span>}</span>
              <span className="display text-xl">{p.title[lang]}</span><span className="text-sm text-muted">{p.summary[lang]}</span>
              <span className="text-sm">{t(p.goal)}, {t("perDay", { n: p.kcal })}</span>
              {avoid.length ? <span className="text-sm font-semibold text-rose-deep">{t("conflict", { list: list(avoid, t) })}</span> : profile && fits(p, profile) && <span className="flex items-center gap-1 text-sm font-semibold text-sage-deep"><Icon name="check" size={16} />{t("yourMatch")}</span>}
            </Link>);
        })}
      </div>
    </>
  );
}
