"use client";
import { useState } from "react";
import { addDays, today, weekday } from "@/lib/dates";
import { dayName, formatDate } from "@/lib/i18n";
import { mondayOf, weekStreak } from "@/lib/stats";
import { update, useStore, type BodyEntry, type Lift, type State } from "@/lib/store";
import { useApp } from "./context";
import { PageHead, Skeleton } from "./ui";

export function Progress() {
  const s = useStore();
  const { t } = useApp();
  return s ? <Inner s={s} /> : <Skeleton label={t("loading")} />;
}

function WeightChart({ data }: { data: BodyEntry[] }) {
  const { t, lang } = useApp();
  const [hover, setHover] = useState<number | null>(null);
  const W = 560, H = 190, L = 40, R = 16, T = 26, B = 26;
  const lo = Math.floor(Math.min(...data.map((d) => d.kg)) - 1), hi = Math.ceil(Math.max(...data.map((d) => d.kg)) + 1);
  const t0 = Date.parse(data[0].date), span = Date.parse(data.at(-1)!.date) - t0 || 1;
  const pts = data.map((d) => ({ ...d, x: data.length === 1 ? (L + W - R) / 2 : L + ((Date.parse(d.date) - t0) / span) * (W - L - R), y: T + ((hi - d.kg) / (hi - lo)) * (H - T - B) }));
  const cur = pts[hover ?? pts.length - 1] ?? pts.at(-1)!;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-pan-y" role="img" aria-label={`${t("weight")}: ${pts.at(-1)!.kg} ${t("kg")}`}
      onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * W; setHover(pts.reduce((m, p, i) => Math.abs(p.x - x) < Math.abs(pts[m].x - x) ? i : m, 0)); }} onPointerLeave={() => setHover(null)}>
      {[lo, (lo + hi) / 2, hi].map((v) => { const y = T + ((hi - v) / (hi - lo)) * (H - T - B); return <g key={v}><line x1={L} x2={W - R} y1={y} y2={y} stroke="#e7dfdc" /><text x={L - 8} y={y + 4} textAnchor="end" fontSize="12" fill="#6f6166">{v}</text></g>; })}
      <line x1={cur.x} x2={cur.x} y1={T} y2={H - B} stroke="#cfc3bf" />
      <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="#a8475c" strokeWidth="2" strokeLinejoin="round" />
      <circle cx={cur.x} cy={cur.y} r="5" fill="#a8475c" stroke="#fff" strokeWidth="2" />
      <text x={Math.min(W - 90, Math.max(L + 60, cur.x))} y="14" textAnchor="middle" fontSize="13" fontWeight="600" fill="#2b2327">{cur.kg} {t("kg")}, {formatDate(cur.date, lang)}</text>
      <text x={L} y={H - 6} fontSize="12" fill="#6f6166">{formatDate(data[0].date, lang)}</text>
      {data.length > 1 && <text x={W - R} y={H - 6} textAnchor="end" fontSize="12" fill="#6f6166">{formatDate(data.at(-1)!.date, lang)}</text>}
    </svg>
  );
}

function BodyForm() {
  const { t } = useApp();
  return (
    <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), n = (k: string) => Number(f.get(k)) || undefined;
      const entry: BodyEntry = { date: String(f.get("date")), kg: n("kg")!, waist: n("waist"), hips: n("hips") };
      update((s) => ({ body: [...s.body.filter((b) => b.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date)) }));
      e.currentTarget.reset();
    }}>
      <label className="min-w-36 flex-1"><span className="label">{t("date")}</span><input className="input" name="date" type="date" required defaultValue={today()} max={today()} /></label>
      {([["kg", "weight", "kg", 30, 250], ["waist", "waist", "cm", 40, 200], ["hips", "hipsSize", "cm", 50, 220]] as const).map(([name, label, unit, min, max]) => (
        <label key={name} className="min-w-24 flex-1"><span className="label">{t(label)}, {t(unit)}</span><input className="input" name={name} type="number" inputMode="decimal" step="0.1" min={min} max={max} required={name === "kg"} /></label>))}
      <button className="btn">{t("addEntry")}</button>
    </form>
  );
}

function Inner({ s }: { s: State }) {
  const { t, lang } = useApp();
  const now = today();
  const dates = s.logs.map((l) => l.date);
  const start = addDays(mondayOf(now), -28);
  const byLift = Object.values(Object.groupBy(s.lifts, (l) => l.exercise)) as Lift[][];
  const recent = [...s.logs].reverse();
  const water = Array.from({ length: 7 }, (_, i) => addDays(now, i - 6)).map((d) => ({ d, n: s.water[d] ?? 0 }));
  const top = Math.max(s.waterGoal, ...water.map((w) => w.n));
  return (
    <>
      <PageHead title={t("progress")} />
      <div className="grid items-start gap-4 md:grid-cols-2">
        <section className="card md:col-span-2">
          <dl className="grid grid-cols-3 gap-3">{[[t("streak"), weekStreak(dates, now)], [t("total"), s.logs.length], [t("minutesTotal"), s.logs.reduce((a, l) => a + l.minutes, 0)]].map(([k, v]) => <div key={k} className="flex flex-col-reverse justify-end"><dt className="text-sm text-muted">{k}</dt><dd className="display text-4xl">{v}</dd></div>)}</dl>
        </section>
        <section className="card">
          <h2 className="mb-3 font-semibold">{t("last5weeks")}</h2>
          <ol className="grid grid-cols-7 gap-1.5 text-center text-xs">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => <li key={d} aria-hidden="true" className="text-muted">{dayName(d, lang)}</li>)}
            {Array.from({ length: 35 }, (_, i) => addDays(start, i)).map((d) => { const n = dates.filter((x) => x === d).length; return <li key={d} title={`${formatDate(d, lang)}: ${n}`} className={`grid h-9 place-items-center rounded-lg ${n ? "bg-sage-deep font-semibold text-white" : d > now ? "text-line" : "bg-line/50 text-muted"} ${d === now ? "ring-2 ring-ink" : ""}`}>{+d.slice(8)}</li>; })}
          </ol>
        </section>
        <section className="card">
          <h2 className="mb-3 font-semibold">{t("history")}</h2>
          {recent.length ? <ul className="max-h-64 divide-y divide-line overflow-y-auto">{recent.map((l) => <li key={l.id} className="flex items-center justify-between gap-3 py-2"><span><span className="block">{l.title[lang]}</span><span className="text-sm text-muted">{formatDate(l.date, lang)}, {l.minutes} {t("min")}</span></span><button className="min-h-11 px-2 text-sm text-muted hover:text-rose" aria-label={`${t("remove")}: ${l.title[lang]}, ${formatDate(l.date, lang)}`} onClick={() => update((s) => ({ logs: s.logs.filter((x) => x.id !== l.id) }))}>{t("remove")}</button></li>)}</ul> : <p className="text-muted">{t("noHistory")}</p>}
        </section>
        <section className="card md:col-span-2">
          <h2 className="mb-3 font-semibold">{t("body")}</h2>
          <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            {s.body.length ? <WeightChart data={s.body} /> : <p className="text-muted">{t("noWeights")}</p>}
            {s.body.length > 0 && <ul className="max-h-48 divide-y divide-line overflow-y-auto text-sm">{[...s.body].reverse().map((b) => <li key={b.date} className="flex items-center justify-between gap-2 py-1"><span>{formatDate(b.date, lang)}: <b>{b.kg} {t("kg")}</b><span className="text-muted">{b.waist ? `, ${t("waist").toLowerCase()} ${b.waist}` : ""}{b.hips ? `, ${t("hipsSize").toLowerCase()} ${b.hips}` : ""}</span></span><button className="min-h-11 px-2 text-muted hover:text-rose" aria-label={`${t("remove")}: ${formatDate(b.date, lang)}`} onClick={() => update((s) => ({ body: s.body.filter((x) => x.date !== b.date) }))}>{t("remove")}</button></li>)}</ul>}
          </div>
          <BodyForm />
        </section>
        <section className="card">
          <h2 className="mb-3 font-semibold">{t("lifts")}</h2>
          {byLift.length ? <table className="w-full text-left text-sm"><thead className="text-muted"><tr><th className="font-normal">{t("exercises")}</th><th className="font-normal">{t("latest")}</th><th className="font-normal">{t("best")}</th></tr></thead><tbody>{byLift.map((ls) => { const f = (l: Lift) => `${l.kg} ${t("kg")} × ${l.reps}`; return <tr key={ls[0].exercise} className="border-t border-line"><td className="py-2 pr-2">{ls[0].name[lang]}</td><td>{f(ls.at(-1)!)}</td><td className="font-semibold">{f(ls.reduce((a, b) => (b.kg > a.kg ? b : a)))}</td></tr>; })}</tbody></table> : <p className="text-muted">{t("noLifts")}</p>}
        </section>
        <section className="card">
          <h2 className="mb-3 font-semibold">{t("waterWeek")}</h2>
          <ol className="grid grid-cols-7 gap-2 text-center text-xs text-muted">{water.map(({ d, n }) => <li key={d} title={`${formatDate(d, lang)}: ${n}`}><span className="block text-ink">{n}</span><span className="flex h-24 items-end justify-center border-b border-line"><span className="w-5 rounded-t bg-[#5b8fa8]" style={{ height: `${(n / top) * 100}%` }} /></span>{dayName(weekday(d), lang)}</li>)}</ol>
          <label className="mt-4 flex items-center justify-between gap-3 text-sm">{t("waterGoal")}<select className="input w-24!" value={s.waterGoal} onChange={(e) => update({ waterGoal: +e.target.value })}>{[4, 5, 6, 7, 8, 9, 10, 12].map((n) => <option key={n}>{n}</option>)}</select></label>
        </section>
      </div>
    </>
  );
}
