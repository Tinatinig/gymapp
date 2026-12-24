"use client";
import Link from "next/link";
import { useState } from "react";
import { labelKey } from "@/lib/i18n";
import { EQUIPMENT, LEVELS, MUSCLES, TYPES, type Workout } from "@/lib/types";
import { useApp } from "./context";
import { Choices, Icon, Notice, PageHead } from "./ui";
import { WorkoutCard } from "./workout-bits";

const none = { type: "all", level: "all", length: "all", equipment: "all", focus: "all" };

export function WorkoutLibrary({ workouts }: { workouts: Workout[] }) {
  const { t, lang } = useApp();
  const [f, setF] = useState(none);
  const has = (v: string, list: string[]) => v === "all" || (v === "none" ? !list.some((e) => e !== "mat" && e !== "chair") : list.includes(v));
  const shown = workouts.filter((w) => (f.type === "all" || w.type === f.type) && (f.level === "all" || w.level === f.level) &&
    (f.length === "all" || (f.length === "short") === w.minutes <= 15) && has(f.equipment, w.equipment) && has(f.focus, w.muscles));
  const select = (k: "level" | "length" | "equipment" | "focus", options: [string, string][]) => (
    <label className="min-w-36 flex-1"><span className="label">{t(k)}</span>
      <select className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}><option value="all">{t("all")}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </label>
  );
  const named = (v: string): [string, string] => [v, t(labelKey(v))];
  return (
    <>
      <PageHead title={t("workouts")} />
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        {([["programs", "programs", "programsText"], ["plan", "weeklyPlan", "weeklyPlanText"]] as const).map(([href, a, b]) => (
          <Link key={href} href={`/${lang}/${href}`} className="card flex items-center justify-between gap-3 bg-sand! hover:bg-blush!"><span><span className="block font-semibold">{t(a)}</span><span className="text-sm text-muted">{t(b)}</span></span><Icon name="forward" /></Link>
        ))}
      </div>
      <Choices hideLabel label={t("workouts")} value={f.type} onChange={(type) => setF({ ...f, type })} options={[{ value: "all", label: t("all") }, ...TYPES.map((value) => ({ value: value as string, label: t(value) }))]} />
      <div className="my-5 flex flex-wrap gap-3">
        {select("level", LEVELS.map(named))}{select("length", [["short", t("upTo15")], ["long", t("over15")]])}
        {select("equipment", [["none", t("noEquipment")], ...EQUIPMENT.filter((e) => e !== "mat" && e !== "chair").map(named)])}{select("focus", MUSCLES.map(named))}
      </div>
      {(f.type === "prenatal" || f.type === "postnatal") && <div className="mb-5"><Notice>{t("maternityWarn")}</Notice></div>}
      {shown.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((w) => <WorkoutCard key={w._id} {...{ w, lang, t }} />)}</div>
        : <div className="card grid justify-items-start gap-3"><p>{t("noResults")}</p><button className="btn-quiet" onClick={() => setF(none)}>{t("clearFilters")}</button></div>}
    </>
  );
}
