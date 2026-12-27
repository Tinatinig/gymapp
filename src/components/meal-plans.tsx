"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Dish, PlanCard } from "@/lib/content";
import { today } from "@/lib/dates";
import { FOOD, photoOf } from "@/lib/media";
import { calories, type Profile } from "@/lib/plan";
import { useStore } from "@/lib/store";
import { MEALS, type Meal, type Recipe } from "@/lib/types";
import { useApp } from "./context";
import { Conflict, DishCard, DishSheet, inDiet, Macros, tens, type OpenDish } from "./dish";
import { Food } from "./media";
import { Icon } from "./ui";

const suits = (x: { diet: Recipe["diet"]; allergens: string[] }, p: Profile | null) =>
  !p || (inDiet(x.diet, p.diet) && !x.allergens.some((a) => p.allergies.includes(a)));
const fits = (p: PlanCard, profile: Profile) =>
  suits(p, profile) && p.goal === (profile.goal === "flexibility" ? "maintain" : profile.goal) && (p.goal !== "lose" || calories(profile) !== null);

/** A dish for the meal that comes next, a new one each day. Only dishes with a photo of their own. */
function Featured({ dishes, onOpen }: { dishes: Dish[]; onOpen: (d: OpenDish) => void }) {
  const { t, lang } = useApp();
  const s = useStore();
  const shape = "day -mx-4 overflow-hidden bg-plum sm:mx-0 sm:grid sm:min-h-96 sm:grid-cols-[1fr_1.5fr] sm:rounded-[2rem]";
  if (!s) return <div role="status" aria-label={t("loading")} className={`${shape} min-h-[32rem]`} />;
  const hour = new Date().getHours(), meal: Meal = hour < 11 ? "breakfast" : hour < 16 ? "lunch" : "dinner";
  const pool = dishes.filter((d) => !d.locked && FOOD.has(d.r._id) && d.meals.includes(meal) && suits(d.r, s.profile));
  const r = pool[Math.floor(Date.parse(today()) / 86_400_000) % pool.length]?.r;
  if (!r) return null;
  return (
    <section className={`${shape} text-white`} aria-labelledby="featured">
      <Food eager id={photoOf(r, meal)} className="aspect-4/3 max-h-[38dvh] w-full sm:order-last sm:aspect-auto sm:h-full sm:max-h-none" />
      <div className="@container grid content-center gap-2 p-5 pb-7 sm:p-8">
        <h2 id="featured" className="display plum-title wrap-anywhere">{r.title[lang]}</h2>
        <p className="font-semibold">{t(meal)}, {r.minutes} {t("min")}, {tens(r.kcal)} {t("kcal")}</p>
        <Macros of={r} className="" />
        <button type="button" aria-haspopup="dialog" onClick={() => onOpen({ r, meal, portion: 1 })} className="btn mt-2 min-h-13! justify-self-start bg-white! px-8! text-ink!">{t("seeRecipe")}</button>
      </div>
    </section>
  );
}

const FIRST = 8;
const TILE: Record<Meal, string> = { breakfast: "oats-berries", lunch: "tuna-potato", dinner: "salmon-vegetables", snack: "hummus-carrots" };

export function MealPlans({ plans, dishes: free }: { plans: PlanCard[]; dishes: Dish[] }) {
  const { t, lang, unlocked } = useApp();
  // The page is the same for everyone. Premium recipes are asked for separately.
  const [full, setFull] = useState<Dish[] | null>(null), dishes = (unlocked && full) || free;
  const missing = unlocked && !full && free.some((d) => d.locked);
  useEffect(() => {
    if (!missing) return;
    const stop = new AbortController();
    fetch("/api/dishes", { signal: stop.signal }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`dishes ${r.status}`)))).then(setFull).catch((e) => { if (!stop.signal.aborted) console.warn(e); });
    return () => stop.abort();
  }, [missing]);
  const s = useStore(), profile = s?.profile ?? null;
  const [meal, setMeal] = useState<"all" | Meal>("all");
  const [open, setOpen] = useState<OpenDish | null>(null);
  const kcal = profile && calories(profile);
  // Weight-loss plans are not offered to minors or around pregnancy, so they wait until the profile is read.
  const shown = plans.filter((p) => !(p.goal === "lose" && (!s || (profile && kcal === null)))).sort((a, b) => +a.premium - +b.premium);
  const of = (m: Meal) => dishes.filter((d) => d.meals.includes(m)).sort((a, b) => +suits(b.r, profile) - +suits(a.r, profile) || +FOOD.has(b.r._id) - +FOOD.has(a.r._id));
  const card = (m: Meal, d: Dish) => <DishCard r={d.r} meal={m} locked={d.locked} onOpen={() => setOpen({ r: d.r, meal: m, portion: 1 })} />;
  return (
    <div>
      <h1 className="display mb-4 text-[2.5rem] sm:text-5xl">{t("meals")}</h1>
      <Featured dishes={dishes} onOpen={setOpen} />
      <div className="shelf mt-5 gap-2">
        <a href="#plans" className="btn-quiet shrink-0">{t("weekPlans")}<Icon name="down" size={18} /></a>
        <Link href={`/${lang}/personal?kind=meals`} className="btn-quiet shrink-0">{t("madeForYou")}<Icon name="forward" size={18} /></Link>
      </div>
      <div id="dishes" role="group" aria-label={t("meals")} className="shelf scroll-mt-4 mt-8 gap-3">
        {(["all", ...MEALS] as const).map((m) => (
          <button key={m} type="button" aria-pressed={meal === m} onClick={() => setMeal(m)} className="group grid w-24 shrink-0 grid-cols-[minmax(0,1fr)] content-start gap-2 rounded-2xl text-center text-sm leading-tight aria-pressed:font-semibold aria-pressed:text-rose sm:w-32">
            <span className="grid aspect-square w-full place-items-center overflow-hidden rounded-2xl bg-plum text-white outline-offset-3 group-aria-pressed:outline-3 group-aria-pressed:outline-rose">{m === "all" ? <Icon name="meals" size={32} /> : <Food id={TILE[m]} className="size-full" />}</span>
            <span className="pt-0.5 wrap-break-word [:lang(ka)_&]:text-xs sm:[:lang(ka)_&]:text-sm">{t(m)}</span>
          </button>))}
      </div>
      {meal !== "all" ? <div className="mt-6 grid gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">{of(meal).map((d) => <div key={d.r._id}>{card(meal, d)}</div>)}</div>
        : MEALS.map((m) => (
          <section key={m} aria-labelledby={`meal-${m}`} className="mt-10">
            <h2 id={`meal-${m}`} className="display mb-3 text-2xl sm:text-3xl">{t(m)}</h2>
            <ul className="shelf gap-4 md:grid! md:grid-cols-3 md:gap-y-7 lg:grid-cols-4">{of(m).slice(0, FIRST).map((d) => <li key={d.r._id} className="w-[68vw] max-w-72 shrink-0 md:w-auto md:max-w-none">{card(m, d)}</li>)}</ul>
            {of(m).length > FIRST && <button type="button" className="btn-quiet mt-4" onClick={() => { setMeal(m); document.getElementById("dishes")?.scrollIntoView(); }}>{t("showAll", { n: of(m).length })}</button>}
          </section>))}
      <section id="plans" aria-labelledby="plans-h" className="mt-14">
        <h2 id="plans-h" className="display text-3xl sm:text-4xl">{t("weekPlans")}</h2>
        {profile && <p className="mt-2 max-w-2xl text-muted">{kcal && <span className="font-semibold text-ink">{t("dailyEstimate")}: {kcal} {t("kcal")}. </span>}{t(kcal ? "dailyEstimateText" : "noEstimate")}</p>}
        <div className="mt-5 grid gap-x-4 gap-y-8 sm:grid-cols-2">
          {shown.map((p) => (
            <Link key={p._id} href={`/${lang}/meals/${p._id}`} className="group block">
              <span className="relative block overflow-hidden rounded-3xl"><Food id={p.photo} className="aspect-3/2 w-full transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none" />{p.premium && !unlocked && <span className="absolute top-3 right-3 flex items-center gap-1 day rounded-full bg-white px-2.5 py-1 text-sm"><Icon name="lock" size={16} />{t("premium")}</span>}</span>
              <span className="display mt-3 block text-2xl group-hover:text-rose-deep">{p.title[lang]}</span>
              <span className="block">{p.summary[lang]}</span>
              <span className="block text-sm text-muted">{p.diet !== "any" && `${t(p.diet)}. `}{t(p.goal)}, {t("perDay", { n: p.kcal })}</span>
              <Conflict of={p} />
              {profile && fits(p, profile) && <span className="flex items-center gap-1 text-sm font-semibold text-sage-deep"><Icon name="check" size={16} />{t("yourMatch")}</span>}
            </Link>))}
        </div>
      </section>
      {open && <DishSheet dish={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
