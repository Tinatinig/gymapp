"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { standing } from "@/lib/challenges";
import type { PersonalCard } from "@/lib/personal-types";
import type { State } from "@/lib/store";
import { Bar, running } from "./challenges";
import { useApp } from "./context";
import { Icon } from "./ui";

function Row({ href, title, text, of }: { href: string; title: string; text: string; of?: number }) {
  const { lang } = useApp();
  return <li><Link href={`/${lang}/${href}`} className="flex min-h-18 items-center gap-4 py-3 hover:text-rose-deep"><span className="min-w-0 flex-1"><span className="block font-semibold wrap-anywhere">{title}</span><span className="block text-sm text-muted">{text}</span>{of !== undefined && <Bar of={of} />}</span><span className="text-rose"><Icon name="forward" /></span></Link></li>;
}

/** The program and challenges she is doing now. `saved` are the plans on her account. */
export function MyPlans({ s, now, saved }: { s: State; now: string; saved: ReactNode }) {
  const { t, lang } = useApp();
  const p = s.program, total = p ? p.week.length * p.weeks : 0, mine = running(s);
  return (
    <section aria-labelledby="mine-h" className="card mt-5 p-5! sm:p-7!">
      <h2 id="mine-h" className="display text-2xl sm:text-3xl">{t("myPlans")}</h2>
      {!p && !mine.length && <p className="mt-2 text-muted">{t("myNone")}</p>}
      <ul className="mt-2 divide-y divide-line">
        {p && <Row href={`programs/${p.id}`} title={p.title[lang]} text={p.done >= total ? t("programDone") : t("mySession", { n: p.done, total })} of={p.done / total} />}
        {mine.map(({ a, c }) => { const { done } = standing(a, c.days, now); return <Row key={c.id} href={`challenges/${c.id}`} title={c.title[lang]} text={t("chDone", { n: done, total: c.days })} of={done / c.days} />; })}
        {saved}
      </ul>
      <div className="mt-4 flex flex-wrap gap-3"><Link href={`/${lang}/workouts#goals`} className="btn-quiet">{t("myPrograms")}</Link><Link href={`/${lang}/challenges`} className="btn-quiet">{t("challenges")}</Link></div>
    </section>
  );
}

export function SavedPlans({ full, items }: { full: { workouts: number; days: number } | null; items: PersonalCard[] }) {
  const { t, lang } = useApp();
  return <>
    {full && <Row href="premium" title={t("prHead")} text={t("prSum", { n: full.workouts, days: full.days })} />}
    {items.map((i) => <Row key={i.id} href={`personal/${i.id}`} title={i.title[lang]} text={i.kind === "meals" ? t("pDays", { n: i.days ?? 0 }) : `${i.minutes} ${t("min")}`} />)}
  </>;
}
