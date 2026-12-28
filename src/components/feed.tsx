"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { NEWS, TIPS } from "@/content/feed";
import { maySweat, PAID } from "@/lib/challenges";
import type { Dish } from "@/lib/content";
import type { Key } from "@/lib/i18n";
import { PRICE } from "@/lib/premium";
import type { State } from "@/lib/store";
import { useApp } from "./context";
import { DishSheet, type OpenDish } from "./dish";
import { Cover, Food } from "./media";
import { Shelf } from "./shelf";
import { ON_STAGE } from "./stage";
import { Swell } from "./waves";

const frame = "flex h-full min-h-[25rem] flex-col overflow-hidden rounded-[1.75rem]";
/** Starts each day with another one, so the row looks new. */
export const turn = <V,>(list: V[], day: number) => list.map((_, i) => list[(i + day) % list.length]);

/** News with its source, free tips, a dish and our offers in one row that scrolls sideways. */
export function Feed({ s, date, dishes, rest = false, className = "" }: { s: State; date: string; dishes: Dish[]; /** Leaves out the news and challenges that the stage above already shows. */ rest?: boolean; className?: string }) {
  const { t, lang, unlocked } = useApp();
  const [dish, setDish] = useState<OpenDish | null>(null);
  const day = Math.floor(Date.parse(date) / 86_400_000), meal = dishes.length ? dishes[day % dishes.length] : null;
  // Pregnancy has its own workouts, and only those are safe to suggest.
  const tips = s.profile && s.profile.maternity !== "none" ? [] : TIPS;
  const kind = (k: Key) => <p className="text-sm font-semibold">{t(k)}</p>;
  const news = turn(NEWS, day).slice(rest ? ON_STAGE : 0).map((n) => <article key={n.id} className={`${frame} bg-card p-6`}><div className="text-rose-deep">{kind("fNews")}</div>
    <p className="mt-4 text-rose"><span className="display block text-6xl tabular-nums">{n.big}</span><span className="font-semibold">{n.unit[lang]}</span></p>
    <h3 className="display mt-4 text-xl">{n.title[lang]}</h3><p className="mt-2 text-ink/80">{n.text[lang]}</p>
    <a href={n.url} target="_blank" rel="noreferrer" className="mt-auto inline-flex min-h-11 items-end pt-3 text-sm font-semibold text-rose-deep underline underline-offset-2">{t("fSource", { name: n.source })}</a></article>);
  const photo = (key: string, k: Key, picture: ReactNode, title: string, text: string, action: ReactNode) => <article key={key} className={`${frame} bg-card`}>{picture}<div className="flex flex-1 flex-col items-start p-6 pt-4"><div className="text-sage-deep">{kind(k)}</div><h3 className="display mt-1 text-xl">{title}</h3><p className="mt-2 mb-4 text-ink/80">{text}</p><div className="mt-auto">{action}</div></div></article>;
  const advice = turn(tips, day).map((x) => photo(x.id, "fTip", <Cover name={x.cover} className="h-44 shrink-0" />, x.title[lang], x.text[lang], <Link href={`/${lang}/${x.href}`} className="btn-quiet">{t("fTry")}</Link>));
  if (meal) advice.splice(1, 0, photo("dish", "fDish", <Food id={meal.r.photo ?? meal.r._id} className="h-44 w-full shrink-0" />, meal.r.title[lang], `${meal.r.kcal} ${t("kcal")}, ${meal.r.minutes} ${t("min")}`, <button type="button" aria-haspopup="dialog" className="btn-quiet" onClick={() => setDish({ r: meal.r, meal: meal.meals[0], portion: 1 })}>{t("seeRecipe")}</button>));
  const offer = (key: string, title: string, text: string, price: string, per: Key, href: string) => <article key={key} className={`${frame} relative isolate bg-plum p-6 text-white`}><div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 text-rose-panel"><Swell /><div className="h-10 bg-current" /></div>
    {kind("fOffer")}<h3 className="display mt-4 text-3xl">{title}</h3><p className="mt-3 text-white/90">{text}</p>
    <div className="mt-auto pt-4"><p className="mb-4 flex items-baseline gap-2"><span className="display text-4xl tabular-nums">{price}</span><span>{t(per)}</span></p><Link href={`/${lang}/${href}`} className="btn bg-white! text-[#250b30]!">{t("fSee")}</Link></div></article>;
  const offers = [
    ...(!rest && maySweat(s.profile) ? PAID.filter((c) => !s.challenges.some((a) => a.id === c.id)).map((c) => offer(c.id, c.title[lang], c.text[lang], c.price!, "chOnce", `challenges/${c.id}`)) : []),
    ...(unlocked ? [] : [offer("premium", t("prHead"), t("prText"), PRICE, "prMonth", "premium")]),
  ];
  // News, advice and an offer take turns.
  const cards = Array.from({ length: Math.max(news.length, advice.length, offers.length) }, (_, i) => [news[i], advice[i], offers[i]]).flat().filter(Boolean);
  return <Shelf id="feed-h" title={t("feed")} cards={cards} width="w-[82%] sm:w-84" className={className}>{dish && <DishSheet dish={dish} onClose={() => setDish(null)} />}</Shelf>;
}
