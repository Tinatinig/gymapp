"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { barred, PAID, standing } from "@/lib/challenges";
import { today } from "@/lib/dates";
import type { Key } from "@/lib/i18n";
import { PRICE, PRICES } from "@/lib/premium";
import type { State } from "@/lib/store";
import { useApp } from "./context";
import { Cover, Food, MovePhoto } from "./media";
import { Price } from "./premium";
import { Shelf } from "./shelf";
import { Icon } from "./ui";
import { Swell } from "./waves";

/** Everything paid in one row on the main page: the two plans and the hard challenges, also the ones she already has. */
export function Offers({ s, className }: { s: State; className?: string }) {
  const { t, lang, unlocked, canTry, mama, canTryMama } = useApp();
  const card = (o: { id: string; picture: ReactNode; title: string; text: string; points: string[]; price?: string; per?: Key; free?: ReactNode; href: string; action: Key }) => (
    <article key={o.id} className="relative isolate flex h-full flex-col overflow-hidden rounded-[2rem] bg-plum text-white">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 text-rose-panel"><Swell /><div className="h-10 bg-current" /></div>
      {o.picture}
      <div className="flex flex-1 flex-col items-start p-6">
        <h3 className="display text-2xl sm:text-3xl">{o.title}</h3><p className="mt-2 text-white/85">{o.text}</p>
        <ul className="mt-4 grid gap-2">{o.points.map((p) => <li key={p} className="flex gap-3"><Icon name="check" />{p}</li>)}</ul>
        <div className="mt-auto pt-6">{o.free ? <div className="mb-4">{o.free}</div> : o.price && <p className="mb-4 flex items-baseline gap-2"><span className="display text-4xl tabular-nums">{o.price}</span><span className="text-white/85">{t(o.per!)}</span></p>}
          <Link href={`/${lang}/${o.href}`} className="btn min-h-13! bg-white! px-8! text-lg text-[#250b30]!">{t(o.action)}</Link></div>
      </div>
    </article>);
  const expecting = !!s.profile && s.profile.maternity !== "none";
  const mother = card({ id: "mama", href: "mama", picture: <MovePhoto id="Mama_Side_Stretch" type="prenatal" className="h-48" />, title: t("mmName"), text: t("mmText"), points: [t("mc_week"), t("mc_birth"), t("mc_section")], price: PRICES.mama, per: "prMonth",
    free: mama ? <p className="display text-3xl">{t("mmActive")}</p> : canTryMama && <p><span className="display block text-3xl sm:text-4xl">{t("trFree")}</span><span className="text-white/85">{t("mmThen")}</span></p>, action: "mmSeeAll" });
  const included = [t("prI1"), t("prI2"), t("prI3")];
  const cards = [
    card({ id: "premium", href: "premium", picture: <div aria-hidden="true" className="grid h-48 grid-cols-2"><Cover name="yoga" className="h-48" /><Food id="salmon-vegetables" className="h-48 w-full" /></div>,
      ...(unlocked ? { title: t("prYours"), text: t("prYoursText"), points: included, action: "prSee" as const } : { title: t("prHead"), text: t("prText"), points: included, price: PRICE, per: "prMonth" as const, free: canTry && <Price />, action: "pMake" as const }) }),
    ...(expecting ? [mother] : []),
    ...PAID.filter((c) => !barred(c, s.profile)).map((c) => {
      const mine = s.challenges.find((a) => a.id === c.id), at = mine && standing(mine, c.days, today());
      return card({ id: c.id, href: `challenges/${c.id}`, picture: <Cover name={c.cover} className="h-48" />, title: c.title[lang], text: c.text[lang], points: c.tasks.slice(0, 3).map((k) => t(`ck_${k}`)), price: c.price, per: "chOnce",
        free: at && <p className="display text-3xl">{at.finished ? t("chWon") : t("chDayOf", { n: at.day, total: c.days })}</p>, action: at && !at.finished && !at.doneToday ? "chOpenTasks" : "fSee" });
    }),
    ...(expecting ? [] : [mother]),
  ];
  return <Shelf id="offers-h" title={t("offers")} cards={cards} width="w-[86%] sm:w-[27rem]" className={className}><Link href={`/${lang}/challenges`} className="btn-quiet mt-4">{t("chAllLink")}<Icon name="forward" size={18} /></Link></Shelf>;
}
