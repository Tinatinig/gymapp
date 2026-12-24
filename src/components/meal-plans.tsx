"use client";
import Link from "next/link";
import { useState } from "react";
import type { PlanCard } from "@/lib/content";
import { calories, type Profile } from "@/lib/plan";
import { useStore } from "@/lib/store";
import { GOALS } from "@/lib/types";
import { useApp } from "./context";
import { Food } from "./media";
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
      {profile && <section className="card mb-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 bg-sage! px-6!"><div className="flex-1 basis-56"><h2 className="font-semibold">{t("dailyEstimate")}</h2><p className="text-sm">{t(kcal ? "dailyEstimateText" : "noEstimate")}</p></div>{kcal && <p className="display text-4xl">{kcal} <span className="text-xl">{t("kcal")}</span></p>}</section>}
      <Link href={`/${lang}/personal?kind=meals`} className="mb-6 flex items-center justify-between gap-3 border-y border-line py-3 hover:text-rose-deep"><span><span className="block font-semibold">{t("madeForYou")}</span><span className="text-sm text-muted">{t("pRow")}</span></span><Icon name="forward" /></Link>
      <Choices scroll hideLabel label={t("obGoal")} value={goal} onChange={setGoal} options={[{ value: "all", label: t("all") }, ...GOALS.map((value) => ({ value: value as string, label: t(value) }))]} />
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {shown.map((p) => {
          const avoid = p.allergens.filter((a) => profile?.allergies.includes(a));
          return (
            <Link key={p._id} href={`/${lang}/meals/${p._id}`} className="group flex flex-col overflow-hidden rounded-3xl bg-card">
              <span className="relative block"><Food id={p.photo} className="h-48 w-full" />{p.premium && !unlocked && <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-sm"><Icon name="lock" size={16} />{t("premium")}</span>}</span>
              <span className="flex flex-col gap-1 p-5"><span className="display text-xl group-hover:text-rose-deep">{p.title[lang]}</span><span className="text-sm text-muted">{p.summary[lang]}</span>
              <span className="mt-1 text-sm font-medium">{p.diet !== "any" && `${t(p.diet)}. `}{t(p.goal)}, {t("perDay", { n: p.kcal })}</span>
              {avoid.length ? <span className="text-sm font-semibold text-rose-deep">{t("conflict", { list: list(avoid, t) })}</span> : profile && fits(p, profile) && <span className="flex items-center gap-1 text-sm font-semibold text-sage-deep"><Icon name="check" size={16} />{t("yourMatch")}</span>}</span>
            </Link>);
        })}
      </div>
    </>
  );
}
