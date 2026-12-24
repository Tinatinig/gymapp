"use client";
import { update, useStore, type ActiveProgram } from "@/lib/store";
import { useApp } from "./context";
export function ProgramActions({ program }: { program: ActiveProgram }) {
  const { t, lang } = useApp();
  const s = useStore();
  const active = s?.program?.id === program.id ? s.program : null;
  if (!active) return <button className="btn" disabled={!s} onClick={() => update({ program })}>{t("startProgram")}</button>;
  const total = active.week.length * active.weeks;
  return (
    <div className="card flex flex-wrap items-center gap-4 bg-sage!">
      <p className="flex-1 basis-56"><span className="block font-semibold">{active.done >= total ? t("programDone") : t("activeProgram")}</span><span className="text-sm">{t("fromProgram", { title: active.title[lang], n: Math.min(active.done + 1, total), total })}</span></p>
      <button className="btn-quiet" onClick={() => update({ program: null })}>{t("stopProgram")}</button>
    </div>
  );
}
