"use client";
import { useState } from "react";
import { asksKilos, MONTHS, mostKilos, pace, type Profile } from "@/lib/plan";
import type { T } from "@/lib/i18n";
import { useApp } from "./context";
import { Choices } from "./ui";

/** Her calories a day and when she could reach her weight. */
export function paceText(p: Profile, t: T) {
  const x = pace(p);
  if (!x) return null;
  const goal = Math.round((p.weight + (p.goal === "lose" ? -x.kg : x.kg)) * 10) / 10;
  return `${t("wgKcal", { n: x.kcal })} ${x.weeks && x.weeks <= 104 ? t("wgWhen", { kg: goal, n: x.weeks }) : t("wgSlow")}`;
}

/** How many kilos and how fast. Shown only when a change of weight is right for her. */
export function WeightGoal({ p, tried, onChange }: { p: Profile; tried?: boolean; onChange: (change: Profile["change"]) => void }) {
  const { t } = useApp();
  const saved = p.change && p.change.kg < 0 === (p.goal === "lose") ? p.change : undefined;
  const [kg, setKg] = useState(saved ? String(Math.abs(saved.kg)) : "");
  const [months, setMonths] = useState(saved?.months ?? 1);
  if (!asksKilos(p) || !(p.weight > 0 && p.height > 0)) return null;
  const most = mostKilos(p), lose = p.goal === "lose", x = pace(p), bad = !x && (!!kg || !!tried);
  if (most < 1) return <p role="note" className="rounded-2xl bg-blush/60 px-4 py-3 text-sm">{t("wgHealthy")}</p>;
  const send = (text: string, m: number) => { setKg(text); setMonths(m); const n = Number(text); onChange(n > 0 ? { kg: lose ? -n : n, months: m } : undefined); };
  return (
    <div className="grid gap-5">
      <label className="block"><span className="label">{t(lose ? "wgLose" : "wgGain")}</span>
        <input className="input max-w-36" type="number" inputMode="decimal" step="0.5" min={0.5} max={most} value={kg} aria-invalid={bad} onChange={(e) => send(e.target.value, months)} />
        {bad && <span className="mt-1 block text-sm text-rose-deep">{t("checkRange", { min: 0.5, max: most })}{lose && Number(kg) > most && ` ${t("wgMost")}`}</span>}</label>
      <Choices label={t("wgTime")} value={months} onChange={(m) => send(kg, m)} options={MONTHS.map((value) => ({ value: value as number, label: t(value === 1 ? "wgMonth" : "wgMonths", { n: value }) }))} />
      <div role="status">{x && <div className="rounded-2xl bg-sage px-4 py-3 text-sage-ink"><p className="font-semibold">{paceText(p, t)}</p>{x.late && <p className="mt-1 text-sm">{t(lose ? "wgLateLose" : "wgLateGain")}</p>}</div>}</div>
      <p className="text-sm text-muted">{t("wgCare")}</p>
    </div>
  );
}
