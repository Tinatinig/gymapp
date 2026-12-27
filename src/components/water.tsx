"use client";
import { useState } from "react";
import { addDays, weekday } from "@/lib/dates";
import { dayName, formatDate } from "@/lib/i18n";
import { averageMl, GLASS_ML, toMl } from "@/lib/stats";
import { update, useStore, useToday, type State } from "@/lib/store";
import { useApp } from "./context";
import { Sheet } from "./sheet";
import { Icon } from "./ui";
import { WATER_CARD, WaterGlass } from "./water-glass";

const MAX_ML = 30 * GLASS_ML;
/** Water is stored in glasses, so other amounts become part of a glass. */
const save = (date: string, change: (ml: number) => number) =>
  update((s) => ({ water: { ...s.water, [date]: Math.min(MAX_ML, Math.max(0, change(toMl(s.water[date])))) / GLASS_ML } }));

const weekTo = (end: string) => Array.from({ length: 7 }, (_, i) => addDays(end, i - 6));

/** Seven days up to `end`, with the daily goal as a line. Every bar is a button. */
export function WaterBars({ s, end, day, onPick }: { s: State; end: string; day?: string; onPick: (d: string) => void }) {
  const { t, lang } = useApp();
  const goal = toMl(s.waterGoal), days = weekTo(end);
  const top = Math.max(goal, ...days.map((d) => toMl(s.water[d]))) * 1.2;
  return (
    <div className="relative">
      <ol className="grid grid-cols-7 gap-1 text-center text-sm text-muted">
        {days.map((d) => { const ml = toMl(s.water[d]), on = d === day; return (
          <li key={d}>
            <button type="button" aria-pressed={day === undefined ? undefined : on} aria-label={`${formatDate(d, lang)}: ${ml} ${t("ml")}`} onClick={() => onPick(d)} className={`group w-full rounded-xl pb-1 ${on ? "font-semibold text-ink" : "hover:text-ink"}`}>
              <span className="flex h-36 flex-col items-center justify-end border-b border-line"><span className="relative z-10 bg-white px-0.5 text-xs leading-4 tabular-nums">{ml || ""}</span><span className={`w-full max-w-8 rounded-t-lg transition-[height] duration-500 ease-out motion-reduce:transition-none ${on ? "bg-water-deep" : "bg-water group-hover:bg-water-deep"}`} style={{ height: `${(ml / top) * 100}%` }} /></span>
              <span className="mt-1.5 block">{dayName(weekday(d), lang)}</span>
            </button>
          </li>); })}
      </ol>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-36"><span className="absolute inset-x-0 border-t-2 border-dashed border-ink/35" style={{ bottom: `${(goal / top) * 100}%` }} /></div>
      <p className="mt-2 text-sm text-muted">{t("waterGoalLine", { n: goal })}</p>
    </div>
  );
}

/** Water history. She can pick any day and correct it. */
export function WaterSheet({ start, onClose }: { start: string; onClose: () => void }) {
  const { t, lang } = useApp();
  const s = useStore();
  const [day, setDay] = useState(start);
  const now = useToday();
  if (!s) return null;
  // Weeks are counted back from today, so the newest one is always full.
  const back = Math.max(0, Math.floor((Date.parse(now) - Date.parse(day)) / 604_800_000)), end = addDays(now, -7 * back), from = addDays(end, -6);
  const ml = toMl(s.water[day]), goal = toMl(s.waterGoal), average = averageMl(weekTo(end).map((d) => s.water[d]));
  const arrow = "grid size-11 shrink-0 place-items-center rounded-full hover:bg-sky disabled:opacity-30";
  return (
    <Sheet labelledBy="water-sheet-h" onClose={onClose}>
      <div className="grid gap-7 px-5 pt-6 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8">
        <h2 id="water-sheet-h" className="display pr-14 text-3xl">{t("water")}</h2>
        <section aria-label={t("waterHistory")}>
          <div className="mb-3 flex items-center justify-between gap-2 text-center">
            <button type="button" className={arrow} aria-label={t("prevWeek")} onClick={() => setDay(addDays(end, -7))}><Icon name="back" /></button>
            <p aria-live="polite"><span className="block font-semibold">{from.slice(5, 7) === end.slice(5, 7) ? +from.slice(8) : formatDate(from, lang)}–{formatDate(end, lang)}</span><span className="text-sm text-muted">{average ? t("waterAverage", { n: average }) : t("waterNone")}</span></p>
            <button type="button" className={arrow} aria-label={t("nextWeek")} disabled={!back} onClick={() => setDay(addDays(end, 7))}><Icon name="forward" /></button>
          </div>
          <WaterBars s={s} end={end} day={day} onPick={setDay} />
        </section>
        <section aria-labelledby="water-day-h">
          <h3 id="water-day-h" className="font-semibold">{day === now ? t("today") : formatDate(day, lang)}</h3>
          <p aria-live="polite"><span className="display text-5xl tabular-nums">{ml}</span> <span className="text-lg">{t("ofMl", { n: goal })}</span></p>
          <div className="mt-4 grid grid-cols-4 gap-2">{[100, 250, 330, 500].map((n) => <button key={n} type="button" className="btn-quiet px-1! whitespace-nowrap" aria-label={t("addMl", { n })} onClick={() => save(day, (v) => v + n)}>+{n}</button>)}</div>
          <form className="mt-4 grid grid-cols-2 gap-2" onSubmit={(e) => {
            e.preventDefault();
            const n = Math.round(Number(new FormData(e.currentTarget).get("ml")));
            const less = (e.nativeEvent as SubmitEvent).submitter?.dataset.less !== undefined;
            save(day, (v) => (less ? v - n : v + n));
          }}>
            <label className="col-span-2"><span className="label">{t("amountMl")}</span><input className="input" name="ml" type="number" inputMode="numeric" min={1} max={MAX_ML} step={1} defaultValue={200} required /></label>
            <button className="btn bg-water-deep! hover:bg-[#2c5a70]!">{t("addAmount")}</button>
            <button data-less className="btn-quiet" disabled={!ml}>{t("takeAway")}</button>
          </form>
        </section>
        <label className="flex items-center justify-between gap-3 border-t border-line pt-5">{t("waterGoal")}
          <select className="input w-36!" value={s.waterGoal} onChange={(e) => update({ waterGoal: +e.target.value })}>{[...new Set([4, 5, 6, 7, 8, 9, 10, 12, s.waterGoal])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{toMl(n)} {t("ml")}</option>)}</select></label>
      </div>
    </Sheet>
  );
}

/** Today's water: a 3D glass that fills up to the daily goal. */
export function WaterCard({ s, date, wide }: { s: State; date: string; /** Fills the page width on the welcome page. */ wide?: boolean }) {
  const { t, lang } = useApp();
  const [justFull, setJustFull] = useState(false);
  const [open, setOpen] = useState(false);
  // What the day held before the last tap, for Undo.
  const [before, setBefore] = useState<{ date: string; ml: number; after: number } | null>(null);
  const ml = toMl(s.water[date]), goal = toMl(s.waterGoal), full = ml >= goal;
  const add = (n: number) => { setJustFull(!full && ml + n >= goal); setBefore({ date, ml, after: Math.min(MAX_ML, ml + n) }); save(date, (v) => v + n); };
  const history = () => { setBefore(null); setOpen(true); };
  // Water changed elsewhere since then must not be overwritten.
  const canUndo = before?.date === date && before.after === ml;
  return (
    <section className={`overflow-hidden rounded-[2rem] p-5 **:focus-visible:outline-ink sm:p-6 ${wide ? "md:p-10" : "max-md:-order-1"}`} style={{ background: WATER_CARD }} aria-labelledby="water-h">
      <div className={`grid grid-cols-[1fr_1.2fr] gap-x-1 ${wide ? "md:grid-cols-2 md:gap-x-10" : ""}`}>
        <div className="flex min-w-0 flex-col">
          <h2 id="water-h" className={wide ? "display text-2xl md:text-4xl" : "text-lg font-semibold"}>{t("water")}</h2>
          <div aria-live="polite">
            <p className="mt-1"><span className={`display block tabular-nums ${wide ? "text-6xl md:text-8xl" : "text-6xl"}`}>{ml}</span> <span className="text-lg">{t("ofMl", { n: goal })}</span></p>
            <p className="mt-1 flex items-center gap-2 font-medium">{full ? <><span onAnimationEnd={() => setJustFull(false)} className={`grid size-7 shrink-0 place-items-center rounded-full bg-water-deep text-white ${justFull ? "goal-in" : ""}`}><Icon name="check" size={18} /></span>{t("waterDone")}</> : t("waterLeft", { n: goal - ml })}</p>
          </div>
          <div className={`mt-auto grid gap-2 pt-5 ${wide ? "md:max-w-sm md:grid-cols-2" : ""}`}>
            {[1, 2].map((n) => <button key={n} className={`min-h-13! px-3! whitespace-nowrap ${n === 1 ? "btn bg-water-deep! hover:bg-[#2c5a70]!" : "btn-quiet border-transparent!"}`} aria-label={t("addMl", { n: n * GLASS_ML })} onClick={() => add(n * GLASS_ML)}><Icon name="plus" size={18} />{n * GLASS_ML} {t("ml")}</button>)}
          </div>
          <div className="mt-1 flex flex-wrap gap-x-5 text-sm font-semibold">
            <button className="min-h-11 underline underline-offset-4" aria-haspopup="dialog" onClick={history}>{t("otherAmount")}</button>
            <button className="min-h-11 underline underline-offset-4 disabled:opacity-0" disabled={!canUndo} onClick={() => { if (!before) return; setJustFull(false); save(date, () => before.ml); setBefore(null); }}>{t("undo")}</button>
          </div>
        </div>
        <WaterGlass fill={ml / goal} className={`h-72 self-center ${wide ? "md:h-[28rem]" : ""}`} />
      </div>
      <button className={`-mx-2 mt-2 grid w-[calc(100%+1rem)] grid-cols-7 rounded-2xl px-2 py-2 text-center text-xs hover:bg-white/50 ${wide ? "md:max-w-md" : ""}`} aria-haspopup="dialog" aria-label={t("waterHistory")} onClick={history}>
        {weekTo(date).map((d) => <span key={d} className={d === date ? "font-semibold" : ""}><span className="mx-auto flex h-7 w-5 items-end overflow-hidden rounded-t-sm rounded-b-md border-2 border-water-deep bg-white"><span className="w-full bg-water-deep" style={{ height: `${Math.min(100, (toMl(s.water[d]) / goal) * 100)}%` }} /></span><span className="mt-1 block">{dayName(weekday(d), lang)}</span></span>)}
      </button>
      {open && <WaterSheet start={date} onClose={() => setOpen(false)} />}
    </section>
  );
}
