"use client";
import Link from "next/link";
import { useState } from "react";
import { labelKey } from "@/lib/i18n";
import { EQUIPMENT, LEVELS, MUSCLES, TYPES, type Workout } from "@/lib/types";
import { useApp } from "./context";
import { Cover } from "./media";
import { Choices, Icon, Notice, PageHead } from "./ui";

const none = { type: "all", level: "all", length: "all", equipment: "all", focus: "all" };

export function WorkoutLibrary({ workouts }: { workouts: Workout[] }) {
  const { t, lang } = useApp();
  const [f, setF] = useState(none);
  const has = (v: string, list: string[]) => v === "all" || (v === "none" ? !list.some((e) => e !== "mat" && e !== "chair") : list.includes(v));
  const shown = workouts.filter((w) => (f.type === "all" || w.type === f.type) && (f.level === "all" || w.level === f.level) &&
    (f.length === "all" || (f.length === "short") === w.minutes <= 15) && has(f.equipment, w.equipment) && has(f.focus, w.muscles));
  const select = (k: "level" | "length" | "equipment" | "focus", options: [string, string][]) => (
    <label className="min-w-0"><span className="label">{t(k)}</span>
      <select className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}><option value="all">{t("all")}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </label>
  );
  const active = [f.level, f.length, f.equipment, f.focus].filter((v) => v !== "all").length;
  const named = (v: string): [string, string] => [v, t(labelKey(v))];
  return (
    <>
      <PageHead title={t("workouts")} />
      <div className="mb-6 grid border-t border-line md:grid-cols-3 md:gap-x-8">
        {([["personal", "madeForYou", "pRow"], ["programs", "programs", "programsText"], ["plan", "weeklyPlan", "weeklyPlanText"]] as const).map(([href, a, b]) => (
          <Link key={href} href={`/${lang}/${href}`} className="flex items-center justify-between gap-3 border-b border-line py-3 hover:text-rose-deep"><span><span className="block font-semibold">{t(a)}</span><span className="text-sm text-muted">{t(b)}</span></span><Icon name="forward" /></Link>
        ))}
      </div>
      <Choices scroll hideLabel label={t("workouts")} value={f.type} onChange={(type) => setF({ ...f, type })} options={[{ value: "all", label: t("all") }, ...TYPES.map((value) => ({ value: value as string, label: t(value) }))]} />
      <details className="mt-3 mb-6">
        <summary className="inline-flex min-h-11 items-center gap-2 font-semibold">{t("filters")}{active > 0 && <span className="grid size-6 place-items-center rounded-full bg-rose text-xs text-white">{active}</span>}<span className="turn"><Icon name="down" size={18} /></span></summary>
      <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4">
        {select("level", LEVELS.map(named))}{select("length", [["short", t("upTo15")], ["long", t("over15")]])}
        {select("equipment", [["none", t("noEquipment")], ...EQUIPMENT.filter((e) => e !== "mat" && e !== "chair").map(named)])}{select("focus", MUSCLES.map(named))}
      </div>
      </details>
      {(f.type === "prenatal" || f.type === "postnatal") && <div className="mb-5"><Notice>{t("maternityWarn")}</Notice></div>}
      {shown.length ? <div className="gap-5 md:columns-2">{TYPES.map((type) => [type, shown.filter((w) => w.type === type)] as const).filter(([, group]) => group.length).map(([type, group]) => (
        <section key={type} aria-labelledby={`type-${type}`} className="mb-5 break-inside-avoid overflow-hidden rounded-3xl bg-card">
          <Cover name={type} className="h-36 sm:h-44" /><h2 id={`type-${type}`} className="display px-5 pt-4 text-2xl">{t(type)}</h2>
          <ul className="divide-y divide-line px-5">{group.map((w) => (
            <li key={w._id}><Link href={`/${lang}/workouts/${w._id}`} className="group flex items-center gap-4 py-3.5 sm:py-4">
              <span className="min-w-0 flex-1"><span className="block font-semibold group-hover:text-rose-deep">{w.title[lang]}</span><span className="block text-sm text-muted max-sm:hidden">{w.summary[lang]}</span><span className="mt-0.5 block text-sm max-sm:text-muted">{w.minutes} {t("min")}, {t(w.level).toLowerCase()}</span></span>
              <span className="text-muted transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"><Icon name="forward" size={20} /></span>
            </Link></li>))}</ul>
        </section>))}</div>
        : <div className="card grid justify-items-start gap-3"><p>{t("noResults")}</p><button className="btn-quiet" onClick={() => setF(none)}>{t("clearFilters")}</button></div>}
    </>
  );
}
