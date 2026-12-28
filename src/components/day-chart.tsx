"use client";
import { useState } from "react";
import { formatDate } from "@/lib/i18n";
import { useApp } from "./context";

/** One bar per day. The number of the chosen day is above; without one, the last day. */
export function DayChart({ title, unit, data }: { title: string; unit: string; data: { date: string; n: number }[] }) {
  const { t, lang } = useApp();
  const [chosen, setChosen] = useState<number | null>(null);
  const most = Math.max(1, ...data.map((d) => d.n)), day = data[chosen ?? data.length - 1] ?? data.at(-1);
  if (!day) return null;
  return (
    <section className="card mb-5 p-5!">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4"><h2 className="font-semibold">{title}</h2><p className="text-sm text-muted"><span className="font-semibold text-ink tabular-nums">{day.n}</span> {unit.toLowerCase()}, {formatDate(day.date, lang)}</p></div>
      <div className="flex gap-3">
        <div aria-hidden="true" className="flex h-44 flex-col justify-between text-right text-xs text-muted tabular-nums"><span>{most}</span><span>0</span></div>
        {/* The table below has the same numbers for screen readers and keyboards. */}
        <div aria-hidden="true" className="min-w-0 flex-1" onPointerLeave={() => setChosen(null)}>
          <div className="flex h-44 border-y border-line">{data.map((d, i) => (
            <div key={d.date} className="flex h-full min-w-0 flex-1 items-end px-px" onPointerEnter={() => setChosen(i)} onPointerDown={() => setChosen(i)}><div className={`mx-auto w-full max-w-8 rounded-t-sm ${d === day ? "bg-rose-deep" : "bg-rose"}`} style={{ height: d.n ? `max(3px, ${(d.n / most) * 100}%)` : 0 }} /></div>))}</div>
          <div className="mt-1.5 flex justify-between text-xs text-muted"><span>{formatDate(data[0].date, lang)}</span><span>{formatDate(data.at(-1)!.date, lang)}</span></div>
        </div>
      </div>
      <details className="mt-3 text-sm"><summary className="inline-flex min-h-11 items-center font-semibold text-rose">{t("aTable")}</summary>
        <div className="max-h-72 overflow-y-auto"><table className="w-full"><thead><tr className="border-b border-line text-left text-muted"><th className="py-2 font-normal">{t("aDay")}</th><th className="py-2 text-right font-normal">{unit}</th></tr></thead>
          <tbody>{[...data].reverse().map((d) => <tr key={d.date} className="border-b border-line"><td className="py-2">{formatDate(d.date, lang)}</td><td className="py-2 text-right tabular-nums">{d.n}</td></tr>)}</tbody></table></div></details>
    </section>
  );
}
