"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import type { MealDay, Recipe } from "@/lib/types";
import { useApp } from "./context";
import { Choices } from "./ui";
import { list } from "./workout-bits";
export function MealWeek({ days, portion, recipes }: { days: MealDay[]; portion: number; recipes: Record<string, Recipe> }) {
  const { t, lang } = useApp();
  const allergies = useStore()?.profile?.allergies ?? [];
  const [day, setDay] = useState(0);
  const slots = (["breakfast", "lunch", "dinner", "snack"] as const).map((slot) => ({ slot, r: recipes[days[day]?.[slot]] })).filter((x) => x.r);
  const n = (v: number) => Math.round(v * portion);
  return (
    <>
      <Choices hideLabel label={t("days")} value={day} onChange={setDay} options={days.map((_, i) => ({ value: i, label: t("day", { n: i + 1 }) }))} />
      <p className="my-4 text-muted">{t("perDay", { n: slots.reduce((s, x) => s + n(x.r.kcal), 0) })}</p>
      <div className="grid gap-3">
        {slots.map(({ slot, r }) => {
          const avoid = r.allergens.filter((a) => allergies.includes(a));
          return (
            <details key={`${day}${slot}`} className="card">
              <summary className="flex flex-wrap items-baseline gap-x-3"><span className="w-full text-sm text-muted">{t(slot)}</span><span className="display flex-1 text-xl">{r.title[lang]}</span><span className="text-sm text-muted">{n(r.kcal)} {t("kcal")}, {r.minutes} {t("min")}</span>
                {avoid.length > 0 && <span className="w-full text-sm font-semibold text-rose-deep">{t("conflict", { list: list(avoid, t) })}</span>}</summary>
              <div className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                <div><h3 className="font-semibold">{t("ingredients")}</h3><ul className="mt-1 list-disc pl-5">{r.ingredients[lang].map((i) => <li key={i}>{i}</li>)}</ul>{portion !== 1 && <p className="mt-2 text-sm text-muted">{t("portion", { n: portion })}</p>}</div>
                <div><h3 className="font-semibold">{t("method")}</h3><ol className="mt-1 list-decimal pl-5">{r.steps[lang].map((i) => <li key={i}>{i}</li>)}</ol></div>
                <p className="text-sm text-muted sm:col-span-2">{t("protein")} {n(r.protein)} {t("g")}, {t("carbs").toLowerCase()} {n(r.carbs)} {t("g")}, {t("fat").toLowerCase()} {n(r.fat)} {t("g")}.{r.allergens.length > 0 && ` ${t("contains", { list: list(r.allergens, t) })}.`}</p>
              </div>
            </details>);
        })}
      </div>
    </>
  );
}
