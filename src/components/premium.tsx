"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { today } from "@/lib/dates";
import { dayName, formatDate, type Key } from "@/lib/i18n";
import { AREAS, FULL_LIMIT, MINUTES, PLACES, STYLES, type FullChoices, type FullPlan, type FullRequest } from "@/lib/personal-types";
import { suggest } from "@/lib/personal";
import { asksKilos, GYM_DAYS, mostKilos, pace, programGoal, type Profile } from "@/lib/plan";
import { PRICE } from "@/lib/premium";
import { update, useStore, type State } from "@/lib/store";
import { ALLERGENS, DIETS, EQUIPMENT, LEVELS } from "@/lib/types";
import { useSession } from "@/lib/auth-client";
import { useApp } from "./context";
import { Macros, tens } from "./dish";
import { Cover, Food, MovePhoto } from "./media";
import { RANGES } from "./onboarding";
import { errorKey, ErrorNote } from "./personal";
import { Choices, Icon, PageHead, Skeleton } from "./ui";
import { Swell } from "./waves";
import { paceText, WeightGoal } from "./weight-goal";

/** Remembered while she signs in, so she comes back here. */
export const NEXT_KEY = "nami:next";
/** The free week comes first while she still has it, always with the price that follows. */
export const Price = () => { const { t, canTry } = useApp(); return canTry ? <p><span className="display block text-3xl sm:text-4xl">{t("trFree")}</span><span className="text-white/85">{t("trThen")}</span></p>
  : <p className="flex items-baseline gap-2"><span className="display text-4xl tabular-nums sm:text-5xl">{PRICE}</span><span className="text-white/85">{t("prMonth")}</span></p>; };

/** Premium on the main page: the offer, or the way to her plan once it is open. */
export function PremiumCard({ className = "" }: { className?: string }) {
  const { t, lang, unlocked } = useApp();
  return (
    <section aria-labelledby="premium-h" className={`relative isolate overflow-hidden bg-plum text-white max-md:-mx-4 md:rounded-[2rem] ${className}`}>
      <div className="absolute inset-x-0 bottom-0 -z-10 text-rose-panel"><Swell /><div className="h-10 bg-current sm:h-12" /></div>
      <div className="grid items-center gap-x-10 gap-y-7 px-5 pt-8 pb-7 sm:p-10 md:grid-cols-[1.25fr_1fr]">
        <div className="grid justify-items-start gap-4">
          <h2 id="premium-h" className="display text-3xl sm:text-4xl">{t(unlocked ? "prYours" : "prHead")}</h2>
          <p className="max-w-xl text-lg text-white/85">{t(unlocked ? "prYoursText" : "prText")}</p>
          {!unlocked && <><ul className="grid gap-2">{(["prI1", "prI2", "prI3"] as const).map((k) => <li key={k} className="flex gap-3"><Icon name="check" />{t(k)}</li>)}</ul><Price /></>}
          <Link href={`/${lang}/premium`} className="btn min-h-13! bg-white! px-8! text-lg text-[#250b30]!">{t(unlocked ? "prSee" : "pMake")}</Link>
        </div>
        <div aria-hidden="true" className="grid grid-cols-[1.3fr_1fr] items-end gap-3 max-md:hidden"><Cover name="weights" className="h-72 rounded-3xl" /><Food id="salmon-vegetables" className="mb-8 h-52 rounded-3xl" /></div>
      </div>
    </section>
  );
}

type Props = { signedIn: boolean; asked: boolean; canTry: boolean; /** Last day of the free week while it runs. */ trialUntil: string | null; open: boolean; plan: FullPlan | null };
export function Premium(props: Props) {
  const s = useStore(), { t } = useApp();
  return s ? <Flow s={s} {...props} /> : <Skeleton label={t("loading")} />;
}

function Flow({ s, signedIn, asked, canTry, trialUntil, open, plan }: Props & { s: State }) {
  const { t, lang } = useApp();
  const router = useRouter();
  const [mode, setMode] = useState<"show" | "ask" | "making">("show");
  const [error, setError] = useState<Key | null>(null);
  const [, start] = useTransition();
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { if (mode !== "show") { window.scrollTo(0, 0); top.current?.focus(); } }, [mode]);

  async function make(body: FullRequest) {
    setMode("making"); setError(null);
    const wait = new Promise((r) => setTimeout(r, STEPS.length * STEP_MS));
    let failed: Key | null = null;
    try {
      const res = await fetch("/api/premium", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) failed = await errorKey(res, "prFew");
    } catch (e) { console.warn(e); failed = "peLost"; }
    if (failed) { setError(failed); return setMode("ask"); }
    await wait;
    // The waiting screen stays until the new plan has arrived.
    start(() => { router.refresh(); setMode("show"); });
  }

  return (
    <div ref={top} tabIndex={-1} className="outline-none">
      {mode === "making" ? <Making /> : mode === "ask" ? <Questions s={s} error={error} onBack={() => setMode("show")} onDone={make} />
        : plan ? <Plan {...{ plan, open, asked, canTry, trialUntil }} goal={s.profile && t(programGoal(s.profile))} pace={s.profile && paceText(s.profile, t)} onNew={() => setMode("ask")} />
        : <div className="grid gap-8">
          <section className="relative isolate -mx-4 overflow-hidden bg-plum text-white sm:mx-0 sm:rounded-[2rem]">
            <div className="absolute inset-x-0 bottom-0 -z-10 text-rose-panel"><Swell /><div className="h-14 bg-current" /></div>
            <div className="grid items-center gap-x-10 gap-y-6 px-5 pt-8 pb-20 sm:p-10 sm:pb-20 md:grid-cols-[1.2fr_1fr]">
              <div className="grid justify-items-start gap-4">
                <h1 className="display text-4xl sm:text-5xl">{t("prHead")}</h1>
                <p className="text-lg text-white/85">{t(open ? "prOpenText" : "prText")}</p>
                {!open && <Price />}
                {signedIn ? <button type="button" className="btn min-h-14! bg-white! px-8! text-lg text-[#250b30]!" onClick={() => setMode("ask")}>{t("pMake")}</button>
                  : <><p>{t("prAccount")}</p><div className="flex flex-wrap gap-3" onClick={() => { try { sessionStorage.setItem(NEXT_KEY, "premium"); } catch { /* private mode: she returns to the main page */ } }}>
                    <Link className="btn min-h-14! bg-white! px-7! text-lg text-[#250b30]!" href={`/${lang}/sign-up`}>{t("signUp")}</Link><Link className="btn min-h-14! border border-white/50 bg-transparent! px-7! text-white!" href={`/${lang}/sign-in`}>{t("signIn")}</Link></div></>}
                {!open && <p className="text-sm">{t(canTry ? "trNoCard" : "prLook")}</p>}
              </div>
              <div aria-hidden="true" className="grid grid-cols-2 items-end gap-3 max-md:-order-1"><Cover name="weights" className="h-40 rounded-3xl sm:h-80" /><Food eager id="salmon-vegetables" className="h-32 rounded-3xl sm:mb-10 sm:h-56" /></div>
            </div>
          </section>
          <section aria-labelledby="inc" className="card p-6! sm:p-8!"><h2 id="inc" className="display text-2xl">{t("learnMore")}</h2>
            <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">{(["prI1", "prI2", "prI3", "pf1", "pf2", "pf4"] as const).map((k) => <li key={k} className="flex gap-3"><span className="text-sage-deep"><Icon name="check" /></span>{t(k)}</li>)}</ul>
            <p className="mt-5 text-muted">{t("freeStays")}</p></section>
        </div>}
    </div>
  );
}

const TITLES = ["prQ1", "prQ2", "obBody", "obFood"] as const satisfies readonly Key[];
type Num = "age" | "height" | "weight";
/** Starts from the answers she already gave, and saves the new ones to her profile. */
function Questions({ s, error, onBack, onDone }: { s: State; error: Key | null; onBack: () => void; onDone: (r: FullRequest) => void }) {
  const { t } = useApp();
  // After a problem she lands on the last step with her answers still there.
  const [step, setStep] = useState(error ? TITLES.length - 1 : 0);
  const [p, setP] = useState<Partial<Profile>>(s.profile ?? { days: 3, equipment: [], allergies: [], diet: "any", maternity: "none" });
  const [c, setC] = useState<FullChoices>({ area: "full", minutes: 25, place: s.profile?.equipment.includes("machines") ? "gym" : s.profile?.equipment.some(own) ? "own" : "none", style: s.profile ? suggest(s.profile, false).meals.style : "any" });
  const [nums, setNums] = useState<Record<Num, string>>({ age: String(s.profile?.age ?? ""), height: String(s.profile?.height ?? ""), weight: String(s.profile?.weight ?? "") });
  const [tried, setTried] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);
  const set = (x: Partial<Profile>) => setP({ ...p, ...x }), choose = (x: Partial<FullChoices>) => setC({ ...c, ...x });
  const bad = (k: Num) => { const v = Number(nums[k]); return !nums[k] || !(v >= RANGES[k][0] && v <= RANGES[k][1]); };
  const gear = (p.equipment ?? []).filter(own), around = p.maternity !== "none";
  const me = { cycleLength: 28, periodLength: 5, ...p, age: +nums.age, height: +nums.height, weight: +nums.weight } as Profile;
  const body = !bad("age") && !bad("height") && !bad("weight");
  const ok = [!!p.goal && !!p.level, c.place !== "own" || gear.length > 0, body && (!asksKilos(me) || mostKilos(me) < 1 || !!pace(me)), true][step];
  const go = (n: number) => { setTried(false); setStep(n); window.scrollTo(0, 0); head.current?.focus(); };

  function finish() {
    const equipment = c.place === "gym" ? [...new Set([...(p.equipment ?? []), "machines"])] : p.equipment ?? [];
    const profile = { ...me, equipment };
    update((s) => ({ profile, ...(s.profile?.days !== profile.days && { reminders: { ...s.reminders, gym: { ...s.reminders.gym, days: GYM_DAYS[profile.days] } } }), ...(!s.body.length && { body: [{ date: today(), kg: profile.weight }] }) }));
    onDone({ profile, choices: c });
  }
  return (
    <form noValidate className="mx-auto max-w-2xl" onSubmit={(e) => { e.preventDefault(); if (!ok) return setTried(true); if (step === TITLES.length - 1) finish(); else go(step + 1); }}>
      <p className="text-sm text-muted">{t("step", { n: step + 1, total: TITLES.length })}</p>
      <div className="mt-2 mb-6 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-rose transition-[width] duration-500" style={{ width: `${((step + 1) / TITLES.length) * 100}%` }} /></div>
      <h1 ref={head} tabIndex={-1} className="display mb-6 text-[2rem] outline-none sm:text-[2.5rem]">{t(TITLES[step])}</h1>
      <div className="card grid gap-7 p-5! sm:p-8!">
        {step === 0 && <>
          <Choices label={t("pGoal")} value={p.goal ?? null} onChange={(goal) => { set({ goal }); choose({ style: goal === "lose" || goal === "gain" ? "protein" : "any" }); }} options={(["lose", "gain", "maintain", "flexibility"] as const).map((value) => ({ value, label: t(value), hint: t(`g_${value}`) }))} />
          <Choices label={t("obLevel")} value={p.level ?? null} onChange={(level) => set({ level })} options={LEVELS.map((value) => ({ value, label: t(value) }))} />
          <Choices label={t("prArea")} value={c.area} onChange={(area) => choose({ area })} options={AREAS.map((value) => ({ value, label: t(`pa_${value}`) }))} />
          {tried && !ok && <p role="alert" className="font-semibold text-rose-deep">{t("prPick")}</p>}
        </>}
        {step === 1 && <>
          <Choices label={t("obDays")} value={p.days ?? 3} onChange={(days) => set({ days })} options={[2, 3, 4, 5, 6].map((value) => ({ value, label: String(value) }))} />
          <Choices label={t("prLength")} value={c.minutes} onChange={(minutes) => choose({ minutes })} options={MINUTES.map((value) => ({ value, label: `${value} ${t("min")}` }))} />
          <Choices label={t("pPlace")} value={c.place} onChange={(place) => choose({ place })} options={PLACES.map((value) => ({ value, label: t(`pl_${value}`) }))} />
          {c.place === "own" && <Choices multi label={t("obEquipment")} value={gear} onChange={(equipment) => set({ equipment: [...(p.equipment ?? []).filter((e) => !own(e)), ...equipment] })} options={EQUIPMENT.filter(own).map((value) => ({ value, label: t(value as "bench") }))} />}
          {tried && !ok && <p role="alert" className="font-semibold text-rose-deep">{t("prPick")}</p>}
        </>}
        {step === 2 && <>
          <div className="grid gap-5 sm:grid-cols-3">{([["age", ""], ["height", t("cm")], ["weight", t("kg")]] as const).map(([k, unit]) => (
            <label key={k}><span className="label">{t(k)}{unit && `, ${unit}`}</span><input className="input" type="number" inputMode="decimal" min={RANGES[k][0]} max={RANGES[k][1]} value={nums[k]} aria-invalid={tried && bad(k)} onChange={(e) => setNums({ ...nums, [k]: e.target.value })} />
              {tried && bad(k) && <span className="mt-1 block text-sm text-rose-deep">{t("checkRange", { min: RANGES[k][0], max: RANGES[k][1] })}</span>}</label>))}</div>
          {body && <WeightGoal p={me} tried={tried} onChange={(change) => set({ change })} />}
          <Choices label={t("maternity")} value={p.maternity ?? "none"} onChange={(maternity) => set({ maternity, motherDate: maternity === s.profile?.maternity ? s.profile.motherDate : undefined })} options={(["none", "pregnant", "postpartum"] as const).map((value) => ({ value, label: t(`m_${value}`) }))} />
          {around && <p role="note" className="rounded-2xl bg-blush/60 px-4 py-3 text-sm">{t("maternityWarn")} {t("pStageNote")}</p>}
        </>}
        {step === 3 && <>
          <Choices label={t("pDiet")} value={p.diet ?? "any"} onChange={(diet) => set({ diet })} options={DIETS.map((value) => ({ value, label: t(value) }))} />
          <Choices label={t("pStyle")} value={c.style} onChange={(style) => choose({ style })} options={STYLES.map((value) => ({ value, label: t(`ps_${value}`) }))} />
          <Choices multi label={`${t("allergies")} (${t("optional")})`} value={p.allergies ?? []} onChange={(allergies) => set({ allergies })} options={ALLERGENS.map((value) => ({ value, label: t(value as "dairy") }))} />
          <p className="text-sm text-muted">{t("pNotMedical")}</p>
        </>}
        {error && <ErrorNote error={error} max={FULL_LIMIT} />}
      </div>
      <div className="mt-6 flex gap-3"><button type="button" className="btn-quiet min-h-13!" onClick={() => (step ? go(step - 1) : onBack())}>{t("back")}</button><button className="btn min-h-13! max-sm:flex-1 sm:min-w-48">{t(step === TITLES.length - 1 ? "pMake" : "next")}</button></div>
    </form>
  );
}
/** What she may own. Machines belong to the gym, and a mat and a chair are always assumed. */
const own = (e: string) => e === "dumbbells" || e === "bench";

const STEPS = ["prM1", "prM2", "prM3", "prM4"] as const satisfies readonly Key[], STEP_MS = 1700;
/** The water rises while the plan is put together. */
function Making() {
  const { t } = useApp();
  const [n, setN] = useState(0);
  useEffect(() => { const id = setInterval(() => setN((x) => Math.min(x + 1, STEPS.length - 1)), STEP_MS); return () => clearInterval(id); }, []);
  return (
    <section className="relative isolate -mx-4 grid min-h-[34rem] content-center justify-items-center overflow-hidden bg-plum px-5 py-12 text-center text-white sm:mx-0 sm:rounded-[2rem]">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 flex flex-col text-rose-panel transition-[height] duration-[1700ms] ease-in-out" style={{ height: `${18 + n * 22}%` }}><Swell className="shrink-0" /><div className="flex-1 bg-current" /></div>
      <h1 className="display text-3xl sm:text-5xl">{t("prMaking")}</h1>
      <ol className="mt-8 grid gap-3 text-left text-lg">{STEPS.map((k, i) => <li key={k} className={`flex items-center gap-3 transition-opacity duration-500 ${i > n ? "opacity-60" : ""}`}><span className={`grid size-8 shrink-0 place-items-center rounded-full ${i < n ? "bg-white text-[#250b30]" : "border-2 border-white"}`}>{i < n ? <Icon name="check" size={18} /> : i === n && <span className="size-2.5 animate-pulse rounded-full bg-white motion-reduce:animate-none" />}</span>{t(k)}</li>)}</ol>
      <p role="status" className="sr-only">{t(STEPS[n])}</p>
    </section>
  );
}

function Plan({ plan, open, asked, canTry, trialUntil, goal, pace, onNew }: Omit<Props, "signedIn" | "plan"> & { plan: FullPlan; goal: string | null; pace: string | null; onNew: () => void }) {
  const { t, lang } = useApp();
  const router = useRouter();
  const { refetch } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Key | null>(null);
  const renew = () => { if (confirm(t("prReplace"))) onNew(); };
  async function send(trial: boolean) {
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/premium", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ trial }) });
      if (!res.ok) throw new Error(`ask ${res.status}`);
      // The rest of the site learns about Premium from the session.
      await refetch(); router.refresh();
    } catch (e) { console.warn(e); setError("peFailed"); }
    setBusy(false);
  }
  const lock = <span className="ml-auto text-muted"><Icon name="lock" size={20} /></span>;
  return (
    <div className="grid gap-10">
      <PageHead title={t(open ? "prYours" : "prReady")} text={[goal && t("forGoal", { goal }), t("prSum", { n: plan.days.length, days: plan.meals.days }), pace].filter(Boolean).join(". ")} />
      {(!open || trialUntil) && <section aria-labelledby="get" className="relative isolate -mx-4 -mt-10 overflow-hidden bg-plum text-white sm:mx-0 sm:rounded-[2rem]">
        <div className="absolute inset-x-0 bottom-0 -z-10 text-rose-panel"><Swell /><div className="h-2 bg-current" /></div>
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5 px-5 pt-7 pb-10 sm:p-9 sm:pb-12">
          <div className="max-w-xl"><h2 id="get" className="display text-2xl sm:text-3xl">{trialUntil ? t("trOn", { date: formatDate(trialUntil, lang) }) : t(canTry ? "trHead" : asked ? "prAsked" : "prUnlock")}</h2><p className="mt-2 text-white/90">{t(trialUntil ? asked ? "trAsked" : "trOnText" : canTry ? "trText" : asked ? "prAskedText" : "prAskText")}</p></div>
          {asked && !canTry ? <Icon name="check" size={44} /> : <div className="grid gap-3">{!trialUntil && <Price />}<button type="button" className="btn min-h-13! bg-white! px-8! text-lg text-[#250b30]!" disabled={busy} onClick={() => send(canTry)}>{t(canTry ? "trStart" : trialUntil ? "trKeep" : "prAsk")}</button></div>}
          {error && <div className="w-full text-ink"><ErrorNote error={error} max={FULL_LIMIT} /></div>}
        </div>
      </section>}
      <section aria-labelledby="wk"><h2 id="wk" className="display mb-4 text-2xl sm:text-3xl">{t("prQ2")}</h2>
        <ol className="card grid py-2!">{[1, 2, 3, 4, 5, 6, 0].map((d) => {
          const w = plan.days.find((x) => x.day === d), row = "flex min-h-18 items-center gap-3 py-2.5 sm:gap-4";
          const inside = <><span className="w-9 shrink-0 text-sm sm:w-11 font-semibold text-muted">{dayName(d, lang)}</span>{w ? <><MovePhoto id={w.photo} type={w.type} className="h-12 w-16! shrink-0 rounded-xl sm:h-14 sm:w-20!" /><span className="min-w-0"><span className="block font-semibold wrap-anywhere">{w.title[lang]}</span><span className="text-sm text-muted">{t("prMoves", { n: w.moves })}</span></span></> : <span className="text-muted">{t("restDay")}</span>}</>;
          return <li key={d} className="border-b border-line last:border-0">{w?.id ? <Link href={`/${lang}/personal/${w.id}`} className={`${row} hover:text-rose-deep`}>{inside}<span className="ml-auto text-rose"><Icon name="forward" /></span></Link> : <div className={row}>{inside}{w && lock}</div>}</li>;
        })}</ol></section>
      <section aria-labelledby="ml"><h2 id="ml" className="display text-2xl sm:text-3xl">{t("prDay1")}</h2><p className="mt-1 mb-4 text-muted">{plan.meals.summary[lang]}</p>
        <ul className="grid gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">{plan.meals.first.map((m) => <li key={m.meal} className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-4 sm:block"><Food id={m.photo} className="aspect-4/3 w-full rounded-2xl" /><div className="sm:mt-2.5"><p className="text-sm text-muted">{t(m.meal)}, {tens(m.kcal)} {t("kcal")}</p><h3 className="leading-snug font-semibold wrap-anywhere">{m.title[lang]}</h3><Macros of={m} /></div></li>)}</ul>
        {plan.meals.id ? <Link href={`/${lang}/personal/${plan.meals.id}`} className="btn mt-6 min-h-13! px-8!">{t("prAllMeals")}</Link> : <p className="mt-6 flex items-center gap-2 text-muted"><Icon name="lock" size={20} />{t("prMore", { n: plan.meals.days - 1 })}</p>}</section>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-6"><button type="button" className="btn-quiet" onClick={renew}><Icon name="swap" size={18} />{t("prNew")}</button>{open && <Link href={`/${lang}/personal`} className="btn-quiet">{t("prSingle")}</Link>}<p className="w-full text-sm text-muted">{t("pCheck")} {t("pNotMedical")}</p></div>
    </div>
  );
}
