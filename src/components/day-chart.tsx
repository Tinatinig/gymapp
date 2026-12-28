"use client";
import { useState } from "react";
import { formatDate, locale } from "@/lib/i18n";
import { useApp } from "./context";

/** `old` holds the same number of days before these. */
export type Metric = { key: string; label: string; kind?: "percent" | "time"; now: number; before?: number; days: number[]; old?: number[] };

/** One number per day as bars. With several numbers, each is a button above the chart that shows its days. */
export function DayChart({ title, dates, metrics }: { title: string; dates: string[]; metrics: Metric[] }) {
  const { t, lang } = useApp();
  const [key, setKey] = useState(metrics[0].key), [chosen, setChosen] = useState<number | null>(null);
  const m = metrics.find((x) => x.key === key) ?? metrics[0], at = chosen ?? dates.length - 1;
  const number = new Intl.NumberFormat(locale(lang), { maximumFractionDigits: 1 }), change = new Intl.NumberFormat(locale(lang), { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" });
  const format = (n: number, kind: Metric["kind"]) => (kind === "percent" ? `${Math.round(n)}%` : kind === "time" ? `${Math.floor(Math.round(n) / 60)}:${String(Math.round(n) % 60).padStart(2, "0")}` : number.format(n));
  const show = (n: number) => format(n, m.kind);
  // The period before is drawn only when it has something to compare with.
  const old = m.old?.some((n) => n > 0) ? m.old : undefined, most = Math.max(1, ...m.days, ...(old ?? []));
  return (
    <section aria-label={title} className="panel mb-5 overflow-hidden">
      {metrics.length > 1 ? <div role="group" aria-label={title} className="grid grid-cols-2 gap-px border-b border-line bg-line sm:grid-cols-3 xl:grid-cols-6">{metrics.map((x) => (
        <button key={x.key} type="button" aria-pressed={x === m} onClick={() => setKey(x.key)} className={`flex min-w-0 flex-col px-4 pt-3 pb-2.5 text-left transition-colors ${x === m ? "bg-blush" : "bg-card hover:bg-blush/40"}`}>
          <span className={`text-sm ${x === m ? "font-semibold text-rose-deep" : "text-muted"}`}>{x.label}</span>
          <span className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1"><span className="text-2xl font-semibold tabular-nums">{format(x.now, x.kind)}</span>{!!x.before && <span className="text-sm text-muted tabular-nums">{change.format((x.now - x.before) / x.before)}</span>}</span>
        </button>))}</div> : null}
      <div className="p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"><h2 className="font-semibold">{metrics.length > 1 ? m.label : title}</h2>
          <p className="text-sm text-muted">{formatDate(dates[at], lang)}: <span className="font-semibold text-ink tabular-nums">{show(m.days[at])}</span>{old && <>, {t("aPrevious").toLowerCase()}: <span className="text-ink tabular-nums">{show(old[at])}</span></>}</p></div>
        {/* The table below has the same numbers for screen readers and keyboards. */}
        <div aria-hidden="true" className="flex gap-3">
          <div className="flex h-52 flex-col justify-between text-right text-xs leading-none text-muted tabular-nums"><span>{show(most)}</span><span>{show(most / 2)}</span><span>{show(0)}</span></div>
          <div className="min-w-0 flex-1" onPointerLeave={() => setChosen(null)}>
            <div className="relative flex h-52 border-y border-line"><span className="absolute inset-x-0 top-1/2 border-t border-line" />{dates.map((d, i) => (
              <div key={d} className={`relative flex h-full min-w-0 flex-1 items-end justify-center px-px ${i === chosen ? "bg-blush/50" : ""}`} onPointerEnter={() => setChosen(i)} onPointerDown={() => setChosen(i)}>
                <div className="w-full max-w-10 rounded-t bg-rose transition-[height] duration-200 motion-reduce:transition-none" style={{ height: m.days[i] ? `max(3px, ${(m.days[i] / most) * 100}%)` : 0 }} />
                {old && <span className="absolute h-0.5 w-full max-w-10 bg-ink ring-1 ring-card" style={{ bottom: `${(old[i] / most) * 100}%` }} />}
              </div>))}</div>
            <div className="mt-2 flex justify-between text-xs text-muted"><span>{formatDate(dates[0], lang)}</span>{dates.length > 14 && <span className="max-sm:hidden">{formatDate(dates[Math.floor(dates.length / 2)], lang)}</span>}<span>{formatDate(dates.at(-1)!, lang)}</span></div>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6">
          {old && <p aria-hidden="true" className="flex gap-4 text-sm text-muted"><span className="flex items-center gap-2"><span className="size-3 rounded-sm bg-rose" />{t("aThisPeriod")}</span><span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-ink" />{t("aPrevious")}</span></p>}
          <details className="w-full text-sm"><summary className="inline-flex min-h-11 items-center font-semibold text-rose hover:underline">{t("aTable")}</summary>
            <div className="max-h-80 overflow-y-auto"><table className="data-table"><thead><tr><th scope="col">{t("aDay")}</th><th scope="col">{m.label}</th>{old && <th scope="col">{t("aPrevious")}</th>}</tr></thead>
              <tbody>{dates.map((d, i) => <tr key={d}><td>{formatDate(d, lang)}</td><td className="tabular-nums" data-label={m.label}>{show(m.days[i])}</td>{old && <td className="tabular-nums" data-label={t("aPrevious")}>{show(old[i])}</td>}</tr>).reverse()}</tbody></table></div></details>
        </div>
      </div>
    </section>
  );
}
