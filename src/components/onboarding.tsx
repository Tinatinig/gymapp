"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cycleInfo } from "@/lib/cycle";
import { addDays, isDate, today } from "@/lib/dates";
import { GYM_DAYS, type Profile } from "@/lib/plan";
import { update, useStore, type State } from "@/lib/store";
import { ALLERGENS, DIETS, EQUIPMENT, LEVELS } from "@/lib/types";
import { useApp } from "./context";
import { Choices, Skeleton } from "./ui";
import { WeightGoal } from "./weight-goal";

export const RANGES = { age: [13, 90], height: [130, 210], weight: [35, 200], cycleLength: [21, 45], periodLength: [2, 10] } as const;
type NumKey = keyof typeof RANGES;
const TOTAL = 5;

export function Onboarding() {
  const s = useStore();
  const { t } = useApp();
  return s ? <Form s={s} /> : <Skeleton label={t("loading")} />;
}

function Form({ s }: { s: State }) {
  const { t, lang } = useApp();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [p, setP] = useState<Partial<Profile>>(s.profile ?? { equipment: [], allergies: [], diet: "any", maternity: "none", days: 3 });
  const [nums, setNums] = useState<Record<NumKey, string>>(() => {
    const n = (k: NumKey, d = "") => String(s.profile?.[k] ?? d);
    return { age: n("age"), height: n("height"), weight: n("weight"), cycleLength: n("cycleLength", "28"), periodLength: n("periodLength", "5") };
  });
  const info = cycleInfo(s.periodDays, { cycleLength: 28, periodLength: 5 }, today());
  const [last, setLast] = useState(info?.lastStart ?? "");
  const [tried, setTried] = useState(false);
  const set = (x: Partial<Profile>) => setP((o) => ({ ...o, ...x }));

  const bad = (k: NumKey) => { const v = Number(nums[k]); return !nums[k] || !(v >= RANGES[k][0] && v <= RANGES[k][1]); };
  const pregnant = p.maternity === "pregnant";
  const valid = [true, !!p.goal && !!p.level, true, !bad("age") && !bad("height") && !bad("weight"),
    pregnant || (!bad("cycleLength") && !bad("periodLength") && (!last || (isDate(last) && last <= today()))), true][step];

  const num = (k: NumKey, label: string, unit: string) => (
    <label className="block"><span className="label">{label}</span>
      <span className="flex items-center gap-2"><input className="input max-w-36" type="number" inputMode="decimal" min={RANGES[k][0]} max={RANGES[k][1]} value={nums[k]} aria-invalid={tried && bad(k)} onChange={(e) => setNums({ ...nums, [k]: e.target.value })} /><span className="text-muted">{unit}</span></span>
      {tried && bad(k) && <span className="mt-1 block text-sm text-rose-deep">{t("checkRange", { min: RANGES[k][0], max: RANGES[k][1] })}</span>}
    </label>
  );

  function finish() {
    const n = (k: NumKey, d: number) => (bad(k) ? d : Number(nums[k]));
    const profile = { ...p, age: n("age", 30), height: n("height", 165), weight: n("weight", 60), cycleLength: Math.round(n("cycleLength", 28)), periodLength: Math.round(n("periodLength", 5)) } as Profile;
    const date = today();
    update((s) => {
      // A changed date adds that period; days already logged are kept.
      const added = !pregnant && last && last !== info?.lastStart ? Array.from({ length: profile.periodLength }, (_, i) => addDays(last, i)).filter((d) => d <= date) : [];
      return {
        profile, periodDays: [...new Set([...s.periodDays, ...added])].sort(),
        ...(s.profile?.days !== profile.days && { reminders: { ...s.reminders, gym: { ...s.reminders.gym, days: GYM_DAYS[profile.days] } } }),
        ...(!s.body.length && { body: [{ date, kg: profile.weight }] }),
      };
    });
    router.push(s.profile ? `/${lang}` : `/${lang}/premium`);
  }

  return (
    <form noValidate className="mx-auto max-w-xl max-md:-mb-28" onSubmit={(e) => {
      e.preventDefault();
      if (!valid) return setTried(true);
      setTried(false);
      if (step === TOTAL) finish(); else { setStep(step + 1); window.scrollTo(0, 0); }
    }}>
      <p className="text-sm text-muted">{t("step", { n: step, total: TOTAL })}</p>
      <div className="mt-2 mb-6 h-1.5 rounded-full bg-line"><div className="h-full rounded-full bg-rose transition-[width] duration-500" style={{ width: `${(step / TOTAL) * 100}%` }} /></div>
      <h1 className="display mb-6 text-[2rem] sm:text-[2.5rem]">{t((["obGoal", "obGoal", "obEquipment", "obBody", "obCycle", "obFood"] as const)[step])}</h1>
      <div className="grid gap-6">
        {step === 1 && <>
          <Choices hideLabel label={t("obGoal")} value={p.goal ?? null} onChange={(goal) => set({ goal })} options={(["lose", "maintain", "gain", "flexibility"] as const).map((value) => ({ value, label: t(value) }))} />
          <Choices label={t("obLevel")} value={p.level ?? null} onChange={(level) => set({ level })} options={LEVELS.map((value) => ({ value, label: t(value), hint: t(({ beginner: "levelBeginner", intermediate: "levelIntermediate", advanced: "levelAdvanced" } as const)[value]) }))} />
          <Choices label={t("obDays")} value={p.days ?? 3} onChange={(days) => set({ days })} options={[2, 3, 4, 5, 6].map((value) => ({ value, label: String(value) }))} />
        </>}
        {step === 2 && <><p className="-mt-3 text-muted">{t("obEquipmentHint")}</p><Choices hideLabel multi label={t("equipment")} value={p.equipment ?? []} onChange={(equipment) => set({ equipment })} options={EQUIPMENT.filter((e) => e !== "mat" && e !== "chair").map((value) => ({ value, label: t(value as "bench") }))} /></>}
        {step === 3 && <><p className="-mt-3 text-muted">{t("obBodyHint")}</p>{num("age", t("age"), "")}{num("height", t("height"), t("cm"))}{num("weight", t("weight"), t("kg"))}
          {!bad("age") && !bad("height") && !bad("weight") && <WeightGoal p={{ ...p, age: +nums.age, height: +nums.height, weight: +nums.weight } as Profile} onChange={(change) => set({ change })} />}
          <Choices label={t("maternity")} value={p.maternity ?? "none"} onChange={(maternity) => set({ maternity, motherDate: undefined })} options={(["none", "pregnant", "postpartum"] as const).map((value) => ({ value, label: t(`m_${value}`) }))} />
          {p.maternity !== "none" && <p role="note" className="rounded-2xl bg-blush/60 px-4 py-3 text-sm">{t("maternityWarn")}</p>}</>}
        {step === 4 && (pregnant ? <p className="text-muted">{t("pregnantPaused")}</p> : <><p className="-mt-3 text-muted">{t("obCycleHint")}</p>
          <label><span className="label">{t("lastPeriod")} ({t("optional")})</span><input type="date" className="input max-w-56" max={today()} value={last} onChange={(e) => setLast(e.target.value)} /></label>
          {num("cycleLength", t("cycleLen"), t("daysUnit"))}{num("periodLength", t("periodLen"), t("daysUnit"))}</>)}
        {step === 5 && <><Choices hideLabel label={t("obFood")} value={p.diet ?? "any"} onChange={(diet) => set({ diet })} options={DIETS.map((value) => ({ value, label: t(value) }))} />
          <Choices multi label={t("allergies")} value={p.allergies ?? []} onChange={(allergies) => set({ allergies })} options={ALLERGENS.map((value) => ({ value, label: t(value as "dairy") }))} /></>}
      </div>
      <div className="sticky bottom-0 -mx-4 mt-8 flex gap-3 bg-bg px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {step > 1 && <button type="button" className="btn-quiet" onClick={() => { setTried(false); setStep(step - 1); }}>{t("back")}</button>}
        <button className="btn max-sm:flex-1 sm:min-w-40" disabled={step === 1 && !valid}>{t(step === TOTAL ? "finish" : "next")}</button>
      </div>
    </form>
  );
}
