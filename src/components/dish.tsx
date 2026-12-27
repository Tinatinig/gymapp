"use client";
import Link from "next/link";
import { scaled } from "@/lib/amounts";
import { photoOf } from "@/lib/media";
import { useStore } from "@/lib/store";
import type { Meal, Recipe } from "@/lib/types";
import { useApp } from "./context";
import { Food } from "./media";
import { Sheet } from "./sheet";
import { Icon } from "./ui";
import { list } from "./workout-bits";

export const inDiet = (dish: Recipe["diet"], hers: Recipe["diet"]) => hers === "any" || dish === "vegan" || dish === hers;

/** Calories are estimates, so the last digit would be false precision. */
export const tens = (kcal: number) => Math.round(kcal / 10) * 10;

/** Protein, carbs and fat of one serving, short enough to compare dishes at a glance.
 *  `relative` keeps the hidden words inside a row that scrolls sideways; without it they widen the page. */
export function Macros({ of, portion = 1, className = "mt-1.5" }: { of: Pick<Recipe, "protein" | "carbs" | "fat">; portion?: number; className?: string }) {
  const { t } = useApp();
  return <span className={`flex flex-wrap gap-1.5 ${className}`}>{(["protein", "carbs", "fat"] as const).map((k) => { const n = Math.round(of[k] * portion); return (
    <span key={k} title={t(k)} className="relative rounded-full bg-blush px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap text-rose-deep tabular-nums"><span aria-hidden="true">{t(`${k}Short`)} {n}{t("g")}</span><span className="sr-only">{t(k)} {n} {t("g")}. </span></span>); })}</span>;
}

export type OpenDish = { r: Recipe; meal: Meal; portion: number };

/** Warns about foods she avoids and dishes outside her diet. */
export function Conflict({ of: { allergens, diet } }: { of: { allergens: string[]; diet: Recipe["diet"] } }) {
  const { t } = useApp();
  const profile = useStore()?.profile;
  if (!profile) return null;
  const avoid = allergens.filter((a) => profile.allergies.includes(a));
  const outside = !inDiet(diet, profile.diet) && t(profile.diet === "vegan" ? "notVegan" : "notVegetarian");
  const text = [outside, avoid.length > 0 && t("conflict", { list: list(avoid, t) })].filter(Boolean).join(". ");
  return text && <span className="block text-sm font-semibold text-rose-deep">{text}</span>;
}

/** A dish in a grid or a row: the photo first, calories in quiet grey. */
export function DishCard({ r, meal, locked, onOpen }: { r: Recipe; meal: Meal; locked: boolean; onOpen: () => void }) {
  const { t, lang } = useApp();
  const inside = <>
    <span className="relative block overflow-hidden rounded-2xl"><Food id={photoOf(r, meal)} className="aspect-4/3 w-full transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none" />
      {locked && <span className="absolute top-3 right-3 flex items-center gap-1 day rounded-full bg-white px-2.5 py-1 text-sm"><Icon name="lock" size={16} />{t("premium")}</span>}</span>
    <span className="mt-2.5 block text-lg leading-snug font-semibold wrap-anywhere group-hover:text-rose-deep">{r.title[lang]}</span>
    <span className="block text-sm text-muted">{r.minutes} {t("min")}, {r.kcal} {t("kcal")}{r.diet !== "any" && `, ${t(r.diet).toLowerCase()}`}</span>
    <Macros of={r} />
    <Conflict of={r} />
  </>;
  return locked ? <Link href={`/${lang}/premium`} className="group block">{inside}</Link> : <button type="button" aria-haspopup="dialog" onClick={onOpen} className="group block w-full text-left">{inside}</button>;
}

/** The whole recipe on one sheet, with amounts already worked out for the portion. */
export function DishSheet({ dish: { r, meal, portion }, onClose }: { dish: OpenDish; onClose: () => void }) {
  const { t, lang } = useApp();
  const n = (v: number) => Math.round(v * portion);
  return (
    <Sheet labelledBy="dish-h" className="max-w-3xl!" onClose={onClose}>
      <div className="bg-plum text-white sm:grid sm:grid-cols-[1fr_1.3fr]">
        <Food eager id={photoOf(r, meal)} className="aspect-4/3 max-h-[42dvh] w-full sm:order-last sm:aspect-3/2 sm:h-full sm:max-h-none short:aspect-auto! short:h-32!" />
        <div className="@container grid content-center gap-1.5 px-5 py-6 [--most:2.25rem] sm:p-8 short:py-3! short:[--most:1.5rem]">
          <h2 id="dish-h" className="display plum-title wrap-anywhere">{r.title[lang]}</h2>
          <p className="text-white/85">{t(meal)}, {r.minutes} {t("min")}{r.diet !== "any" && `, ${t(r.diet).toLowerCase()}`}</p>
          <Macros of={r} portion={portion} />
        </div>
      </div>
      <div className="grid gap-9 px-5 pt-7 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8 md:grid-cols-2">
        <section>
          <h3 className="display text-2xl">{t("ingredients")}</h3>
          {r.allergens.length > 0 && <p className="mt-1 text-sm">{t("contains", { list: list(r.allergens, t) })}</p>}
          <Conflict of={r} />
          <ul className="mt-2 divide-y divide-line">
            {r.ingredients[lang].map((i, n) => <li key={n}><label className="flex min-h-12 items-center gap-3 py-2 has-checked:text-muted has-checked:line-through"><input type="checkbox" className="size-5 shrink-0" />{scaled(i, portion)}</label></li>)}
          </ul>
          {portion !== 1 && <p className="mt-2 text-sm text-muted">{t("portion")}</p>}
        </section>
        <section>
          <h3 className="display text-2xl">{t("method")}</h3>
          <ol className="mt-4 grid gap-5">
            {r.steps[lang].map((s, i) => <li key={i} className="grid grid-cols-[2rem_1fr] text-lg leading-snug"><span aria-hidden="true" className="font-semibold text-rose">{i + 1}</span>{s}</li>)}
          </ol>
        </section>
        <section className="md:col-span-2">
          <h3 className="display text-2xl">{t("nutrition")}</h3>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
            {([["energy", tens(r.kcal * portion), "kcal"], ["protein", n(r.protein), "g"], ["carbs", n(r.carbs), "g"], ["fat", n(r.fat), "g"]] as const).map(([k, v, unit]) => <div key={k}><dt className="text-sm text-muted">{t(k)}</dt><dd className="font-semibold">{v} {t(unit)}</dd></div>)}
          </dl>
          <p className="mt-5 text-sm text-muted">{t("photoNote")}</p>
        </section>
      </div>
    </Sheet>
  );
}
