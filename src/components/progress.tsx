"use client";
import { useCallback, useState } from "react";
import { addDays, today, weekday } from "@/lib/dates";
import { dayName, formatDate } from "@/lib/i18n";
import { GLASS_ML, mondayOf, nextMilestone, weeklyTotals, weekStreak } from "@/lib/stats";
import { update, useStore, type BodyEntry, type Lift, type State } from "@/lib/store";
import { useApp } from "./context";
import { Cover } from "./media";
import { Icon, PageHead, Skeleton } from "./ui";

const Remove = ({ label, onClick }: { label: string; onClick: () => void }) => <button className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-blush hover:text-rose-deep" aria-label={label} title={label} onClick={onClick}><Icon name="trash" size={19} /></button>;

export function Progress() {
  const s = useStore();
  const { t } = useApp();
  return s ? <Inner s={s} /> : <Skeleton label={t("loading")} />;
}

function WeightChart({ data }: { data: BodyEntry[] }) {
  const { t, lang } = useApp();
  const [hover, setHover] = useState<number | null>(null);
  // Drawn at its real width, so the labels keep their size on a phone.
  const [W, setW] = useState(560);
  const measure = useCallback((el: HTMLDivElement) => {
    const o = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    o.observe(el);
    return () => o.disconnect();
  }, []);
  const H = 210, L = 40, R = 16, T = 26, B = 26;
  const lo = Math.floor(Math.min(...data.map((d) => d.kg)) - 1), hi = Math.ceil(Math.max(...data.map((d) => d.kg)) + 1);
  const t0 = Date.parse(data[0].date), span = Date.parse(data.at(-1)!.date) - t0 || 1;
  const pts = data.map((d) => ({ ...d, x: data.length === 1 ? (L + W - R) / 2 : L + ((Date.parse(d.date) - t0) / span) * (W - L - R), y: T + ((hi - d.kg) / (hi - lo)) * (H - T - B) }));
  const cur = pts[hover ?? pts.length - 1] ?? pts.at(-1)!;
  return (
    <div ref={measure} className="min-w-0"><svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-pan-y" role="img" aria-label={`${t("weight")}: ${pts.at(-1)!.kg} ${t("kg")}`}
      onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * W; setHover(pts.reduce((m, p, i) => Math.abs(p.x - x) < Math.abs(pts[m].x - x) ? i : m, 0)); }} onPointerLeave={() => setHover(null)}>
      {[lo, (lo + hi) / 2, hi].map((v) => { const y = T + ((hi - v) / (hi - lo)) * (H - T - B); return <g key={v}><line x1={L} x2={W - R} y1={y} y2={y} stroke="#e7dfdc" /><text x={L - 8} y={y + 4} textAnchor="end" fontSize="12" fill="#6f6166">{v}</text></g>; })}
      <line x1={cur.x} x2={cur.x} y1={T} y2={H - B} stroke="#cfc3bf" />
      <polygon points={`${pts[0].x},${H - B} ${pts.map((p) => `${p.x},${p.y}`).join(" ")} ${pts.at(-1)!.x},${H - B}`} fill="#f3dfdb" opacity=".55" />
      <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="#a8475c" strokeWidth="2" strokeLinejoin="round" />
      <circle cx={cur.x} cy={cur.y} r="5" fill="#a8475c" stroke="#fff" strokeWidth="2" />
      <text x={Math.min(W - 90, Math.max(L + 60, cur.x))} y="14" textAnchor="middle" fontSize="13" fontWeight="600" fill="#2b2327">{cur.kg} {t("kg")}, {formatDate(cur.date, lang)}</text>
      <text x={L} y={H - 6} fontSize="12" fill="#6f6166">{formatDate(data[0].date, lang)}</text>
      {data.length > 1 && <text x={W - R} y={H - 6} textAnchor="end" fontSize="12" fill="#6f6166">{formatDate(data.at(-1)!.date, lang)}</text>}
    </svg></div>
  );
}

function BodyForm() {
  const { t } = useApp();
  return (
    <form className="mt-5 grid grid-cols-2 items-end gap-3 border-t border-line pt-5 lg:grid-cols-[repeat(4,1fr)_auto]" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), n = (k: string) => Number(f.get(k)) || undefined;
      const entry: BodyEntry = { date: String(f.get("date")), kg: n("kg")!, waist: n("waist"), hips: n("hips") };
      update((s) => ({ body: [...s.body.filter((b) => b.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date)) }));
      e.currentTarget.reset();
    }}>
      <label className="min-w-0"><span className="label">{t("date")}</span><input className="input" name="date" type="date" required defaultValue={today()} max={today()} /></label>
      {([["kg", "weight", "kg", 30, 250], ["waist", "waist", "cm", 40, 200], ["hips", "hipsSize", "cm", 50, 220]] as const).map(([name, label, unit, min, max]) => (
        <label key={name} className="min-w-0"><span className="label">{t(label)}, {t(unit)}</span><input className="input" name={name} type="number" inputMode="decimal" step="0.1" min={min} max={max} required={name === "kg"} /></label>))}
      <button className="btn max-lg:col-span-2 sm:max-lg:justify-self-start">{t("addEntry")}</button>
    </form>
  );
}

/** This week against her own goal, drawn as one segment per planned workout. */
function WeekRing({ n, goal }: { n: number; goal: number }) {
  const part = 360 / goal, at = (deg: number) => { const a = ((deg - 90) * Math.PI) / 180; return `${(60 + 48 * Math.cos(a)).toFixed(2)} ${(60 + 48 * Math.sin(a)).toFixed(2)}`; };
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="w-28 shrink-0 min-[360px]:w-36 sm:w-44">
      {Array.from({ length: goal }, (_, i) => <path key={i} d={`M${at(i * part + 11)}A48 48 0 0 1 ${at((i + 1) * part - 11)}`} fill="none" strokeWidth="11" strokeLinecap="round" stroke={i < n ? "var(--color-sage-deep)" : "var(--color-line)"} />)}
      {n >= goal ? <path d="M44 61l11 11 22-24" fill="none" stroke="var(--color-sage-deep)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /> : <text x="60" y="73" textAnchor="middle" fontSize="38" fontWeight="600" fill="var(--color-ink)">{n}</text>}
    </svg>
  );
}

function Inner({ s }: { s: State }) {
  const { t, lang } = useApp();
  const now = today();
  const dates = new Set(s.logs.map((l) => l.date));
  const weeks = weeklyTotals(s.logs, now, 8), week = weeks.at(-1)!, goal = s.profile?.days ?? 3;
  const active = weeks.slice(weeks.findIndex((w) => w.count)), most = Math.max(1, ...weeks.map((w) => w.minutes));
  const target = nextMilestone(s.logs.length);
  const start = addDays(mondayOf(now), -28);
  const byLift = Object.values(Object.groupBy(s.lifts, (l) => l.exercise)) as Lift[][];
  const recent = [...s.logs].reverse();
  const water = Array.from({ length: 7 }, (_, i) => addDays(now, i - 6)).map((d) => ({ d, n: s.water[d] ?? 0 }));
  const top = Math.max(s.waterGoal, ...water.map((w) => w.n));
  const kg = s.body.at(-1), change = kg && s.body.length > 1 ? Math.round((kg.kg - s.body[0].kg) * 10) / 10 : null;
  return (
    <>
      <PageHead title={t("progress")} />
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <section className="card flex flex-wrap items-center gap-x-10 gap-y-6 p-6! md:col-span-2 md:p-8!">
          <div className="flex min-w-0 flex-1 basis-72 items-center gap-5 sm:gap-8">
            <WeekRing n={week.count} goal={goal} />
            <div className="min-w-0"><h2 className="display text-xl sm:text-3xl">{t("weekGoal", { n: week.count, goal })}</h2><p className="mt-1 text-muted">{week.count >= goal ? t("weekDone") : t("weekLeft", { n: goal - week.count })}</p></div>
          </div>
          <div className="min-w-0 flex-1 basis-72">
            <dl className="grid grid-cols-3 divide-x divide-line">{[[t("streak"), weekStreak([...dates], now)], [t("total"), s.logs.length], [t("minutesTotal"), s.logs.reduce((a, l) => a + l.minutes, 0)]].map(([k, v]) => <div key={k} className="flex min-w-0 flex-col-reverse justify-end px-3 first:pl-0 sm:px-4"><dt className="text-sm text-muted">{k}</dt><dd className="display text-3xl tabular-nums sm:text-4xl">{v}</dd></div>)}</dl>
            <p className="mt-4 border-t border-line pt-3 text-sm text-muted">{s.logs.length ? t("milestone", { n: target - s.logs.length, goal: target }) : t("firstGoal")}</p>
          </div>
        </section>

        <section className="card p-6!">
          <h2 className="text-lg font-semibold">{t("perWeekMin")}</h2>
          {s.logs.length ? <>
            <p className="text-sm text-muted">{t("avgMin", { n: Math.round(active.reduce((a, w) => a + w.minutes, 0) / Math.max(1, active.length)) })}</p>
            <ol className="mt-4 grid grid-cols-8 gap-1.5 text-center text-xs text-muted sm:gap-2">{weeks.map((w) => (
              <li key={w.monday} aria-label={`${formatDate(w.monday, lang)}: ${w.minutes} ${t("min")}`} title={`${formatDate(w.monday, lang)}: ${w.minutes} ${t("min")}`}>
                <span className="flex h-36 flex-col items-center justify-end border-b border-line"><span className={w === week ? "font-semibold text-ink" : ""}>{w.minutes || ""}</span><span className={`w-full max-w-7 rounded-t ${w === week ? "bg-sage-deep" : "bg-sage-deep/45"}`} style={{ height: `${(w.minutes / most) * 80}%` }} /></span>
                {+w.monday.slice(8)}.{w.monday.slice(5, 7)}
              </li>))}</ol>
          </> : <p className="mt-2 text-muted">{t("noMinutes")}</p>}
        </section>
        <section className="card p-6!">
          <h2 className="mb-3 text-lg font-semibold">{t("last5weeks")}</h2>
          <ol className="grid grid-cols-7 gap-1.5 text-center text-xs">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => <li key={d} aria-hidden="true" className="text-muted">{dayName(d, lang)}</li>)}
            {Array.from({ length: 35 }, (_, i) => addDays(start, i)).map((d) => { const on = dates.has(d); return <li key={d} title={formatDate(d, lang)} className={`mx-auto grid size-8 place-items-center rounded-full ${on ? "bg-sage-deep font-semibold text-white" : d > now ? "text-muted" : "bg-line/50 text-muted"} ${d === now ? "ring-2 ring-ink ring-offset-1" : ""}`}>{+d.slice(8)}{on && <span className="sr-only">, {t("workouts")}</span>}</li>; })}
          </ol>
        </section>

        <section className="card p-6! md:col-span-2">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6"><h2 className="text-lg font-semibold">{t("body")}</h2>{kg && <p><span className="display text-3xl tabular-nums">{kg.kg}</span> {t("kg")}{change !== null && <span className="ml-3 text-sm text-muted">{t("sinceFirst", { n: `${change > 0 ? "+" : change < 0 ? "−" : ""}${Math.abs(change)}`, date: formatDate(s.body[0].date, lang) })}</span>}</p>}</div>
          {s.body.length ? <WeightChart data={s.body} /> : <p className="text-muted">{t("noWeights")}</p>}
          {s.body.length > 0 && <details className="mt-3"><summary className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose">{t("allEntries")}<span className="turn"><Icon name="down" size={16} /></span></summary><ul className="max-h-56 divide-y divide-line overflow-y-auto text-sm">{[...s.body].reverse().map((b) => <li key={b.date} className="flex items-center justify-between gap-2 py-1"><span>{formatDate(b.date, lang)}: <b>{b.kg} {t("kg")}</b><span className="text-muted">{b.waist ? `, ${t("waist").toLowerCase()} ${b.waist}` : ""}{b.hips ? `, ${t("hipsSize").toLowerCase()} ${b.hips}` : ""}</span></span><Remove label={`${t("remove")}: ${formatDate(b.date, lang)}`} onClick={() => update((s) => ({ body: s.body.filter((x) => x.date !== b.date) }))} /></li>)}</ul></details>}
          <BodyForm />
        </section>

        <section className="card p-6!">
          <h2 className="mb-2 text-lg font-semibold">{t("lifts")}</h2>
          {byLift.length ? <ul className="divide-y divide-line">{byLift.map((ls) => { const best = ls.reduce((a, b) => (b.kg > a.kg ? b : a)), last = ls.at(-1)!; return (
            <li key={ls[0].exercise} className="flex items-center justify-between gap-4 py-3"><span className="min-w-0"><span className="block font-semibold">{ls[0].name[lang]}</span><span className="block text-sm text-muted">{best.kg > ls[0].kg ? t("firstLift", { n: ls[0].kg }) : `${t("latest")}: ${last.kg} ${t("kg")} × ${last.reps}`}</span></span><span className="shrink-0 text-right"><span className="block text-xs text-muted">{t("best")}</span><span className="display text-xl tabular-nums">{best.kg} {t("kg")}</span></span></li>); })}</ul> : <p className="text-muted">{t("noLifts")}</p>}
        </section>
        <section className="card p-6!">
          <h2 className="mb-3 text-lg font-semibold">{t("waterWeek")}</h2>
          <ol className="grid grid-cols-7 gap-2 text-center text-xs text-muted">{water.map(({ d, n }) => <li key={d} title={`${formatDate(d, lang)}: ${n}`}><span className="block text-ink">{n}</span><span className="flex h-24 items-end justify-center border-b border-line"><span className="w-5 rounded-t bg-water" style={{ height: `${(n / top) * 100}%` }} /></span>{dayName(weekday(d), lang)}</li>)}</ol>
          <label className="mt-4 flex items-center justify-between gap-3 text-sm">{t("waterGoal")}<select className="input w-40!" value={s.waterGoal} onChange={(e) => update({ waterGoal: +e.target.value })}>{[4, 5, 6, 7, 8, 9, 10, 12].map((n) => <option key={n} value={n}>{n} ({n * GLASS_ML} {t("ml")})</option>)}</select></label>
        </section>
        <section className="card p-6! md:col-span-2">
          <h2 className="mb-3 text-lg font-semibold">{t("history")}</h2>
          {recent.length ? <ul className="max-h-80 divide-y divide-line overflow-y-auto">{recent.map((l) => <li key={l.id} className="flex items-center gap-4 py-3"><Cover name={l.type} className="h-14 w-20! shrink-0 rounded-xl max-[359px]:hidden" /><span className="min-w-0 flex-1"><span className="block font-semibold">{l.title[lang]}</span><span className="text-sm text-muted">{formatDate(l.date, lang)}, {l.minutes} {t("min")}</span></span><Remove label={`${t("remove")}: ${l.title[lang]}, ${formatDate(l.date, lang)}`} onClick={() => update((s) => ({ logs: s.logs.filter((x) => x.id !== l.id) }))} /></li>)}</ul> : <p className="text-muted">{t("noHistory")}</p>}
        </section>
      </div>
    </>
  );
}
