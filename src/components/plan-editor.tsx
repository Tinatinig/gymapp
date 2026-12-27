"use client";
import { useState } from "react";
import { setPlan } from "@/app/[lang]/admin/actions";
import { formatDate } from "@/lib/i18n";
import { addMonths, adminDay, type PlanInfo } from "@/lib/premium";
import { useApp } from "./context";
import { Sheet } from "./sheet";

/** A user's plan in the admin list, and the window that changes it. */
export function PlanEditor({ id, name, plan }: { id: string; name: string; plan: PlanInfo }) {
  const { t, lang } = useApp();
  const [open, setOpen] = useState(false);
  const date = (iso: string) => `${formatDate(iso, lang)} ${iso.slice(0, 4)}`;
  return <>
    {plan.active ? <span className="inline-block rounded-full bg-rose px-2.5 py-0.5 text-xs font-semibold text-on">{t("premium")}</span> : t("aFree")}
    {plan.since && <span className="block text-muted">{plan.active ? plan.until ? t("aUntil", { date: date(plan.until) }) : t("aNoEnd") : t("aEnded", { date: date(plan.until!) })}</span>}
    {plan.left !== undefined && <span className={`block ${plan.left <= 7 ? "font-semibold text-rose-deep" : "text-muted"}`}>{t("aLeft", { n: plan.left })}</span>}
    <button type="button" aria-haspopup="dialog" aria-label={`${t("aChange")}: ${name}`} onClick={() => setOpen(true)} className="flex min-h-11 items-center text-left font-semibold text-rose hover:underline">{t("aChange")}</button>
    {open && <Sheet labelledBy="plan-h" onClose={() => setOpen(false)}><Editor {...{ id, name, plan, date }} onDone={() => setOpen(false)} /></Sheet>}
  </>;
}

function Editor({ id, name, plan, date, onDone }: { id: string; name: string; plan: PlanInfo; date: (iso: string) => string; onDone: () => void }) {
  const { t } = useApp();
  const now = adminDay(new Date()), from = (plan.active && plan.until) || now;
  // null: no end date.
  const [until, setUntil] = useState<string | null>(plan.active ? plan.until ?? null : addMonths(now, 1));
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  async function send(to: Parameters<typeof setPlan>[1]) {
    setBusy(true); setFailed(false);
    const ok = await setPlan(id, to).catch((e) => { console.error(e); return false; });
    setBusy(false);
    if (ok) onDone(); else setFailed(true);
  }
  const chip = "btn-quiet aria-pressed:bg-rose! aria-pressed:text-on!";
  const facts = [[t("aPlan"), t(plan.active ? "premium" : "aFree")], ...(plan.since ? [[t("aStart"), date(plan.since)], [t(plan.active ? "aEnd" : "aEndedOn"), plan.until ? date(plan.until) : t("aNoEnd")]] : [])];
  return (
    <form className="grid gap-5 px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]" onSubmit={(e) => { e.preventDefault(); send({ until }); }}>
      <h2 id="plan-h" className="display pr-14 text-2xl wrap-anywhere">{name}</h2>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">{facts.map(([k, v]) => <div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
      <div className="border-t border-line pt-5">
        <label className="label" htmlFor="plan-until">{t("aLastDay")}</label>
        <input id="plan-until" className="input" type="date" min={now} max="2099-12-31" required={until !== null} value={until ?? ""} onChange={(e) => setUntil(e.target.value)} />
        <div className="mt-3 flex flex-wrap gap-2">
          {([[1, "aMonth"], [3, "aMonths3"], [12, "aYear"]] as const).map(([n, k]) => <button key={n} type="button" aria-pressed={until === addMonths(from, n)} className={chip} onClick={() => setUntil(addMonths(from, n))}>{t(k)}</button>)}
          <button type="button" aria-pressed={until === null} className={chip} onClick={() => setUntil(null)}>{t("aNoEnd")}</button>
        </div>
      </div>
      <p role="alert" className={failed ? "text-sm font-semibold text-rose-deep" : "hidden"}>{failed && t("aPlanFailed")}</p>
      <div className="flex flex-wrap gap-3">
        <button className="btn" disabled={busy}>{t(plan.active ? "save" : "aGive")}</button>
        {plan.active && <button type="button" className="btn-quiet" disabled={busy} onClick={() => { if (confirm(t("aToFreeSure", { name }))) send("free"); }}>{t("aToFree")}</button>}
      </div>
    </form>
  );
}
