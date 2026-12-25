"use client";
import { useState } from "react";
import { calories } from "@/lib/plan";
import { useStore } from "@/lib/store";
import { photoOf } from "@/lib/media";
import { MEALS, type MealDay, type MealPlan, type Recipe } from "@/lib/types";
import { useApp } from "./context";
import { Conflict, DishSheet, tens, type OpenDish } from "./dish";
import { DishSwap, type SwapFrom } from "./dish-swap";
import { Food } from "./media";
import { Notice } from "./ui";

export function MealWeek({ days, portion, recipes, swap, startDay = 0, goal }: { swap: SwapFrom; goal?: MealPlan["goal"]; startDay?: number; days: MealDay[]; portion: number; recipes: Record<string, Recipe> }) {
  const { t, lang } = useApp();
  const s = useStore();
  const [busy, setBusy] = useState(false);
  const [day, setDay] = useState(startDay);
  const [open, setOpen] = useState<OpenDish | null>(null);
  const slots = MEALS.map((meal) => ({ meal, r: recipes[days[day]?.[meal]] })).filter((x) => x.r);
  // The list hides weight-loss plans from minors and around pregnancy, but a link can still lead here.
  if (goal === "lose" && (!s || (s.profile && calories(s.profile) === null))) return s && <Notice>{t("noEstimate")}</Notice>;
  return (
    <>
      <div role="group" aria-label={t("days")} className="grid grid-cols-7 justify-items-center gap-x-1 gap-y-2 sm:flex sm:flex-wrap sm:gap-3">
        {days.map((_, i) => <button key={i} type="button" aria-pressed={day === i} disabled={busy} aria-label={t("day", { n: i + 1 })} onClick={() => setDay(i)} className="grid h-11 w-full max-w-11 place-items-center rounded-full bg-[#f3efee] font-semibold transition-colors hover:bg-blush aria-pressed:bg-rose aria-pressed:text-white sm:size-12 sm:max-w-none disabled:opacity-60">{i + 1}</button>)}
      </div>
      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="display text-3xl">{t("day", { n: day + 1 })}</h2>
        <p className="text-muted">{t("perDay", { n: tens(slots.reduce((s, x) => s + x.r.kcal, 0) * portion) })}</p>
      </div>
      <ul className="mt-1 divide-y divide-line">
        {slots.map(({ meal, r }) => (
          <li key={`${day}${meal}`} className="py-4">
            <button type="button" aria-haspopup="dialog" onClick={() => setOpen({ r, meal, portion })} className="group grid w-full grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-4 text-left wrap-anywhere sm:grid-cols-[13rem_1fr]">
              <Food id={photoOf(r, meal)} className="aspect-4/3 w-full rounded-2xl" />
              <span><span className="block text-lg leading-snug font-semibold group-hover:text-rose-deep">{r.title[lang]}</span><span className="block text-sm text-muted">{t(meal)}, {r.minutes} {t("min")}, {tens(r.kcal * portion)} {t("kcal")}</span><Conflict of={r} /></span>
            </button>
            <div className="ml-[9.5rem] *:mt-1! has-[form]:ml-0 has-[form]:*:mt-4! sm:ml-[14rem] sm:has-[form]:ml-0"><DishSwap from={swap} day={day} meal={meal} dish={r.title[lang]} onBusy={setBusy} /></div>
          </li>))}
      </ul>
      <p className="mt-4 text-sm text-muted">{t("photoNote")}</p>
      {open && <DishSheet dish={open} onClose={() => setOpen(null)} />}
    </>
  );
}
