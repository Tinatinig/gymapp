"use client";
import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import { addDays, weekday } from "@/lib/dates";
import { dayName, formatDate, monthName } from "@/lib/i18n";
import { averageMl, bestPerDay, mondayOf, nextMilestone, weeklyTotals, weekStreak } from "@/lib/stats";
import { update, useStore, useToday, type BodyEntry, type Lift, type State } from "@/lib/store";
import { useApp } from "./context";
import { Cover } from "./media";
import { Choices, Icon, Skeleton } from "./ui";
import { WaterBars, WaterSheet } from "./water";

const Remove = ({ label, onClick }: { label: string; onClick: () => void }) => <button className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-blush hover:text-rose-deep" aria-label={label} title={label} onClick={onClick}><Icon name="trash" size={19} /></button>;

export function Progress() {
  const s = useStore();
  const { t } = useApp();
  return s ? <Inner s={s} /> : <Skeleton label={t("loading")} />;
}

function WeightChart({ data }: { data: { date: string; kg: number }[] }) {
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
      {[lo, (lo + hi) / 2, hi].map((v) => { const y = T + ((hi - v) / (hi - lo)) * (H - T - B); return <g key={v}><line x1={L} x2={W - R} y1={y} y2={y} className="stroke-line" /><text x={L - 8} y={y + 4} textAnchor="end" fontSize="12" className="fill-muted">{v}</text></g>; })}
      <line x1={cur.x} x2={cur.x} y1={T} y2={H - B} className="stroke-edge" />
      <polygon points={`${pts[0].x},${H - B} ${pts.map((p) => `${p.x},${p.y}`).join(" ")} ${pts.at(-1)!.x},${H - B}`} className="fill-blush" opacity=".55" />
      <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" className="stroke-rose" strokeWidth="2" strokeLinejoin="round" />
      <circle cx={cur.x} cy={cur.y} r="5" className="fill-rose stroke-studio" strokeWidth="2" />
      <text x={Math.min(W - 90, Math.max(L + 60, cur.x))} y="14" textAnchor="middle" fontSize="13" fontWeight="600" className="fill-ink">{cur.kg} {t("kg")}, {formatDate(cur.date, lang)}</text>
      <text x={L} y={H - 6} fontSize="12" className="fill-muted">{formatDate(data[0].date, lang)}</text>
      {data.length > 1 && <text x={W - R} y={H - 6} textAnchor="end" fontSize="12" className="fill-muted">{formatDate(data.at(-1)!.date, lang)}</text>}
    </svg></div>
  );
}

function BodyForm() {
  const { t } = useApp();
  const now = useToday();
  return (
    <form key={now} className="mt-5 grid grid-cols-2 items-end gap-3 border-t border-line pt-5 lg:grid-cols-[repeat(4,1fr)_auto]" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), n = (k: string) => Number(f.get(k)) || undefined;
      const entry: BodyEntry = { date: String(f.get("date")), kg: n("kg")!, waist: n("waist"), hips: n("hips") };
      update((s) => ({ body: [...s.body.filter((b) => b.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date)) }));
      e.currentTarget.reset();
    }}>
      <label className="min-w-0"><span className="label">{t("date")}</span><input className="input" name="date" type="date" required defaultValue={now} max={now} /></label>
      {([["kg", "weight", "kg", 30, 250], ["waist", "waist", "cm", 40, 200], ["hips", "hipsSize", "cm", 50, 220]] as const).map(([name, label, unit, min, max]) => (
        <label key={name} className="min-w-0"><span className="label">{t(label)}, {t(unit)}</span><input className="input" name={name} type="number" inputMode="decimal" step="0.1" min={min} max={max} required={name === "kg"} /></label>))}
      <button className="btn max-lg:col-span-2 sm:max-lg:justify-self-start">{t("addEntry")}</button>
    </form>
  );
}

const Bare = ({ id, title, aside, children, className = "" }: { id: string; title: string; aside?: ReactNode; children: ReactNode; className?: string }) => (
  <section aria-labelledby={id} className={`min-w-0 ${className}`}>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2"><h2 id={id} className="display text-2xl sm:text-3xl">{title}</h2>{aside}</div>
    {children}
  </section>
);

/** This week in words, then its seven days. A day without a workout stays plain, never marked as missed. */
function ThisWeek({ s, now }: { s: State; now: string }) {
  const { t, lang } = useApp();
  const started = s.logs.length > 0;
  const goal = s.profile?.days ?? 3, monday = mondayOf(now), logs = s.logs.filter((l) => l.date >= monday && l.date <= now), dates = s.logs.map((l) => l.date);
  const target = nextMilestone(s.logs.length), streak = weekStreak(dates, now);
  const facts = [streak > 1 ? [t("streak"), streak] : [t("activeWeeks"), new Set(dates.map(mondayOf)).size], [t("total"), s.logs.length], [t("minutesTotal"), s.logs.reduce((a, l) => a + l.minutes, 0)]] as const;
  return (
    <section aria-labelledby="week-h">
      <div className="day -mx-4 grid items-center gap-x-10 gap-y-6 bg-plum px-5 py-7 text-white sm:mx-0 sm:rounded-[2rem] sm:p-9 md:grid-cols-2">
        <div><h2 id="week-h" className="display text-3xl sm:text-4xl">{logs.length ? t("weekGoal", { n: logs.length, goal }) : t("weekFresh")}</h2><p className="mt-1.5 text-lg text-white/85">{!started ? t("noMinutes") : logs.length >= goal ? t("weekDone") : t("weekLeft", { n: goal - logs.length })}</p>{!started && <Link href={`/${lang}/workouts`} className="btn mt-5 bg-white! text-ink! hover:bg-blush!">{t("browseFirst")}</Link>}</div>
        <ol className="grid grid-cols-7 gap-1.5 text-center text-sm text-white/85">{Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((d) => { const hit = logs.some((l) => l.date === d); return (
          <li key={d} aria-current={d === now ? "date" : undefined} aria-label={`${formatDate(d, lang)}${hit ? `, ${t("doneToday").toLowerCase()}` : ""}`}>{dayName(weekday(d), lang)}
            <span className={`mx-auto mt-1.5 grid aspect-square w-full max-w-12 place-items-center rounded-full ${hit ? "bg-rose text-white" : "bg-white/12"} ${d === now ? "ring-2 ring-white ring-offset-2 ring-offset-plum" : ""}`}>{hit ? <Icon name="check" size={20} /> : +d.slice(8)}</span></li>); })}</ol>
      </div>
      {started && <><dl className="mt-6 grid grid-cols-3 gap-3">{facts.map(([k, v]) => <div key={k} className="flex min-w-0 flex-col-reverse justify-end"><dt className="text-sm text-muted">{k}</dt><dd className="display text-3xl tabular-nums sm:text-4xl">{v}</dd></div>)}</dl>
      <p className="mt-3 text-muted">{t("milestone", { n: target - s.logs.length, goal: target })}</p></>}
    </section>
  );
}

/** Twelve weeks at a glance, eight on a phone. A tap on a bar shows that week. */
function Rhythm({ s, now }: { s: State; now: string }) {
  const { t, lang } = useApp();
  const [metric, setMetric] = useState<"count" | "minutes">("count");
  const [picked, setPicked] = useState<string | null>(null);
  const weeks = weeklyTotals(s.logs, now, 12), goal = s.profile?.days ?? 3, week = weeks.find((w) => w.monday === picked) ?? weeks.at(-1)!;
  const top = Math.max(metric === "count" ? goal : 1, ...weeks.map((w) => w[metric])) * 1.05;
  const says = (w: typeof week) => `${t("total")}: ${w.count}, ${w.minutes} ${t("min")}`;
  const title = (w: typeof week) => (w === weeks.at(-1) ? t("thisWeek") : t("weekOf", { date: formatDate(w.monday, lang) }));
  return (
    <Bare id="rhythm-h" title={t("rhythm")} aside={<Choices hideLabel label={t("rhythm")} value={metric} onChange={setMetric} options={[{ value: "count", label: t("total") }, { value: "minutes", label: t("minutesTotal") }]} />}>
      <p aria-live="polite" className="mb-4 text-lg"><span className="font-semibold">{title(week)}</span><span className="block text-base text-muted">{says(week)}</span></p>
      <div className="relative">
        <ol className="grid grid-cols-8 gap-1.5 sm:grid-cols-12 sm:gap-2">{weeks.map((w, i) => <li key={w.monday} className={i < 4 ? "max-sm:hidden" : ""}><button type="button" aria-pressed={w === week} aria-label={`${title(w)}. ${says(w)}`} onClick={() => setPicked(w.monday)} className="group flex h-44 w-full items-end justify-center border-b border-line">
          <span className={`w-full max-w-10 rounded-t-lg transition-[height] duration-500 ease-out motion-reduce:transition-none ${w === week ? "bg-rose" : "bg-rose/60 group-hover:bg-rose/80"}`} style={{ height: `${(w[metric] / top) * 100}%` }} /></button></li>)}</ol>
        {metric === "count" && <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-ink/40" style={{ bottom: `${(goal / top) * 100}%` }} />}
      </div>
      <p className="mt-2 flex justify-between text-sm text-muted"><span className="max-sm:hidden">{formatDate(weeks[0].monday, lang)}</span><span className="sm:hidden">{formatDate(weeks[4].monday, lang)}</span><span>{t("thisWeek")}</span></p>
      <p className="mt-2 text-sm text-muted">{metric === "count" ? t("goalLine", { n: goal }) : t("avgMin", { n: averageMinutes(weeks) })}</p>
    </Bare>
  );
}
/** Counted from her first active week in the range, so weeks before she joined do not lower it. */
const averageMinutes = (weeks: { count: number; minutes: number }[]) => { const since = weeks.slice(Math.max(0, weeks.findIndex((w) => w.count))); return Math.round(since.reduce((a, w) => a + w.minutes, 0) / since.length); };

/** A month and the workouts in it. A tap on a day narrows the list to that day. */
function Month({ s, now }: { s: State; now: string }) {
  const { t, lang } = useApp();
  const [offset, setOffset] = useState(0);
  const [day, setDay] = useState<string | null>(null);
  const d0 = new Date(Date.UTC(+now.slice(0, 4), +now.slice(5, 7) - 1 + offset, 1)), first = d0.toISOString().slice(0, 10), month = first.slice(0, 7);
  const count = new Date(Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + 1, 0)).getUTCDate();
  const logs = s.logs.filter((l) => l.date.startsWith(month)).reverse(), days = new Set(logs.map((l) => l.date));
  const picked = day && days.has(day) ? day : null, shown = picked ? logs.filter((l) => l.date === picked) : logs;
  const oldest = s.logs.reduce((a, l) => (l.date < a ? l.date : a), now).slice(0, 7);
  const go = (n: number) => { setOffset(offset + n); setDay(null); };
  const arrow = "grid size-11 place-items-center rounded-full hover:bg-blush disabled:opacity-30";
  return (
    <Bare id="calendar-h" title={t("calendar")}>
      <div className="grid items-start gap-x-14 gap-y-6 md:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <button type="button" className={arrow} aria-label={t("prevMonth")} disabled={month <= oldest} onClick={() => go(-1)}><Icon name="back" /></button>
            <h3 className="text-lg font-semibold" aria-live="polite">{monthName(+first.slice(5, 7) - 1, lang)} {first.slice(0, 4)}</h3>
            <button type="button" className={arrow} aria-label={t("nextMonth")} disabled={!offset} onClick={() => go(1)}><Icon name="forward" /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-sm text-muted" aria-hidden="true">{[1, 2, 3, 4, 5, 6, 0].map((d) => <span key={d} className="py-1">{dayName(d, lang)}</span>)}</div>
          <div className="grid grid-cols-7 gap-1">{Array.from({ length: count }, (_, i) => addDays(first, i)).map((d, i) => {
            const style = i ? undefined : { gridColumnStart: ((weekday(d) + 6) % 7) + 1 }, look = `mx-auto grid aspect-square w-full max-w-12 place-items-center rounded-full ${d === now ? "underline underline-offset-4 font-bold" : ""}`;
            return days.has(d) ? <button key={d} type="button" style={style} aria-pressed={d === picked} aria-label={`${formatDate(d, lang)}, ${logs.filter((l) => l.date === d).map((l) => l.title[lang]).join(", ")}`} onClick={() => setDay(d === picked ? null : d)} className={`${look} bg-rose font-semibold text-on hover:bg-rose-deep ${d === picked ? "ring-2 ring-ink ring-offset-2" : ""}`}>{i + 1}</button>
              : <span key={d} style={style} className={`${look} ${d > now ? "text-muted" : ""}`}>{i + 1}</span>;
          })}</div>
        </div>
        <div>
          <div className="flex min-h-11 items-center justify-between gap-3"><h3 className="text-lg font-semibold">{picked ? formatDate(picked, lang) : t("history")}</h3>{picked && <button type="button" className="min-h-11 text-sm font-semibold text-rose" onClick={() => setDay(null)}>{t("wholeMonth")}</button>}</div>
          {shown.length ? <ul className="max-h-96 divide-y divide-line overflow-y-auto">{shown.map((l) => <li key={l.id} className="flex items-center gap-4 py-3"><Cover name={l.type} className="h-16 w-24! shrink-0 rounded-xl max-[359px]:hidden" /><span className="min-w-0 flex-1"><span className="block font-semibold">{l.title[lang]}</span><span className="text-sm text-muted">{formatDate(l.date, lang)}, {l.minutes} {t("min")}</span></span><Remove label={`${t("remove")}: ${l.title[lang]}, ${formatDate(l.date, lang)}`} onClick={() => update((s) => ({ logs: s.logs.filter((x) => x.id !== l.id) }))} /></li>)}</ul> : <p className="text-muted">{t("noMonth")}</p>}
        </div>
      </div>
    </Bare>
  );
}

function Spark({ data }: { data: { kg: number }[] }) {
  if (data.length < 2) return null;
  const lo = Math.min(...data.map((d) => d.kg)), span = Math.max(...data.map((d) => d.kg)) - lo || 1;
  const pts = data.map((d, i) => [4 + (i / (data.length - 1)) * 64, 26 - ((d.kg - lo) / span) * 20]);
  return <svg viewBox="0 0 72 32" aria-hidden="true" className="h-8 w-18 shrink-0"><polyline points={pts.map((p) => p.join()).join(" ")} fill="none" stroke="var(--color-rose)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><circle cx={pts.at(-1)![0]} cy={pts.at(-1)![1]} r="3.5" fill="var(--color-rose)" /></svg>;
}

/** One row per exercise. A rise is shown, a drop is not commented on. */
function Lifts({ lifts }: { lifts: Lift[] }) {
  const { t, lang } = useApp();
  const byLift = [...new Set(lifts.map((l) => l.exercise))].map((id) => bestPerDay(lifts.filter((l) => l.exercise === id)));
  return (
    <Bare id="lifts-h" title={t("lifts")}>
      {byLift.length ? <ul className="divide-y divide-line border-y border-line">{byLift.map((days) => { const last = days.at(-1)!, best = days.reduce((a, b) => (b.kg > a.kg ? b : a)), up = Math.round((last.kg - days[0].kg) * 10) / 10; return (
        <li key={last.exercise}><details>
          <summary className="flex min-h-18 items-center gap-3 py-3"><span className="min-w-0 flex-1"><span className="block font-semibold">{last.name[lang]}</span>{up > 0 && <span className="block text-sm text-muted">{t("sinceFirst", { n: `+${up}`, date: formatDate(days[0].date, lang) })}</span>}</span><Spark data={days} /><span className="display shrink-0 text-xl tabular-nums">{last.kg} {t("kg")}</span><span className="turn"><Icon name="down" size={18} /></span></summary>
          <div className="pb-5"><p className="mb-2 text-sm text-muted">{t("bestOn", { n: best.kg, date: formatDate(best.date, lang) })}</p>{days.length > 1 && <WeightChart data={days} />}</div>
        </details></li>); })}</ul> : <p className="text-lg text-muted">{t("noLifts")}</p>}
    </Bare>
  );
}

function Water({ s, now }: { s: State; now: string }) {
  const { t } = useApp();
  const [open, setOpen] = useState<string | null>(null);
  const average = averageMl(Array.from({ length: 7 }, (_, i) => s.water[addDays(now, -i)]));
  return (
    <Bare id="water-h" title={t("water")} aside={<button type="button" aria-haspopup="dialog" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-water-deep" onClick={() => setOpen(now)}>{t("waterHistory")}<Icon name="forward" size={16} /></button>}>
      <p className="mb-3 text-muted">{average ? `${t("last7")}: ${t("waterAverage", { n: average })}` : t("waterNone")}</p>
      <WaterBars s={s} end={now} onPick={setOpen} />
      {open && <WaterSheet start={open} onClose={() => setOpen(null)} />}
    </Bare>
  );
}

/** Closed by default, so the number is there only when she looks for it. */
function Body({ body }: { body: BodyEntry[] }) {
  const { t, lang } = useApp();
  const kg = body.at(-1), change = kg && body.length > 1 ? Math.round((kg.kg - body[0].kg) * 10) / 10 : null;
  return (
    <details className="border-y border-line">
      <summary className="flex min-h-18 items-center justify-between gap-4 py-4"><span><h2 className="display text-2xl sm:text-3xl">{t("body")}</h2><span className="text-muted">{t("bodyText")}</span></span><span className="turn"><Icon name="down" /></span></summary>
      <div className="pb-6">
        {kg ? <>
          <p className="mb-3"><span className="display text-3xl tabular-nums">{kg.kg}</span> {t("kg")}{change !== null && <span className="ml-3 text-sm text-muted">{t("sinceFirst", { n: `${change > 0 ? "+" : change < 0 ? "−" : ""}${Math.abs(change)}`, date: formatDate(body[0].date, lang) })}</span>}</p>
          {body.length > 1 && <WeightChart data={body} />}
          <details className="mt-3"><summary className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-rose">{t("allEntries")}<span className="turn"><Icon name="down" size={16} /></span></summary><ul className="max-h-56 divide-y divide-line overflow-y-auto text-sm">{[...body].reverse().map((b) => <li key={b.date} className="flex items-center justify-between gap-2 py-1"><span>{formatDate(b.date, lang)}: <b>{b.kg} {t("kg")}</b><span className="text-muted">{b.waist ? `, ${t("waist").toLowerCase()} ${b.waist}` : ""}{b.hips ? `, ${t("hipsSize").toLowerCase()} ${b.hips}` : ""}</span></span><Remove label={`${t("remove")}: ${formatDate(b.date, lang)}`} onClick={() => update((s) => ({ body: s.body.filter((x) => x.date !== b.date) }))} /></li>)}</ul></details>
        </> : <p className="text-muted">{t("noWeights")}</p>}
        <BodyForm />
      </div>
    </details>
  );
}

function Inner({ s }: { s: State }) {
  const { t } = useApp();
  const now = useToday();
  return (
    <div className="studio">
      <h1 className="display mb-4 text-[2rem] sm:text-[2.5rem]">{t("progress")}</h1>
      <div className="grid gap-12 md:gap-16">
        <ThisWeek s={s} now={now} />
        {s.logs.length > 0 && <><Rhythm s={s} now={now} /><Month s={s} now={now} /></>}
        <div className="grid items-start gap-x-14 gap-y-12 md:grid-cols-2"><Lifts lifts={s.lifts} /><Water s={s} now={now} /></div>
        <Body body={s.body} />
      </div>
    </div>
  );
}
