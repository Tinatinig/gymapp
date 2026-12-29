"use client";
import { useState } from "react";
import { setChallenge, setPlan } from "@/app/[lang]/admin/actions";
import { findChallenge } from "@/lib/challenges";
import { formatDate } from "@/lib/i18n";
import { addMonths, adminDay, type PlanInfo, type PlanKind, PRICES } from "@/lib/premium";
import { useApp } from "./context";
import { Sheet } from "./sheet";

type Owned = { id: string; open?: string; asked?: string }[];
const useDate = () => { const { lang } = useApp(); return (iso: string) => `${formatDate(iso, lang)} ${iso.slice(0, 4)}`; };

/** The plan in two short lines. What waits for an answer stands out. */
export function PlanSummary({ plan, mama, challenges }: { plan: PlanInfo; mama: PlanInfo; challenges: Owned }) {
  const { t, lang } = useApp(), date = useDate(), open = challenges.filter((c) => c.open).length;
  const mamaText = mama.active ? [t("aTrial"), mama.until ? t("aUntil", { date: date(mama.until) }) : t("aNoEnd")] : mama.since ? [t("aEnded", { date: date(mama.until!) })] : [];
  return <>
    <span className="flex flex-wrap items-center gap-x-2">{plan.active ? <span className="inline-block rounded-full bg-rose px-2.5 py-0.5 text-xs font-semibold text-on">{t(plan.trial ? "aTrial" : "premium")}</span> : t("aFree")}
      {plan.left !== undefined && <span className={plan.left <= 7 ? "font-semibold text-rose-deep" : ""}>{t("aLeft", { n: plan.left })}</span>}</span>
    <span className="block text-sm text-muted">{[plan.since && (plan.active ? (plan.until ? t("aUntil", { date: date(plan.until) }) : t("aNoEnd")) : t("aEnded", { date: date(plan.until!) })), open > 0 && t("aPaid", { n: open })].filter(Boolean).join(". ")}</span>
    {plan.asked && <span className="block text-sm font-semibold text-rose-deep">{t("aAskedOn", { date: date(plan.asked) })}</span>}
    {mamaText.length > 0 && <span className={`block text-sm ${mama.active ? "font-semibold" : "text-muted"}`}>{t("mmName")}: {(mama.active && !mama.trial ? mamaText.slice(1) : mamaText).join(". ")}</span>}
    {mama.asked && <span className="block text-sm font-semibold text-rose-deep">{t("mmName")}: {t("aAskedShort", { date: date(mama.asked) })}</span>}
    {challenges.map((c) => c.asked && !c.open && <span key={c.id} className="block text-sm font-semibold text-rose-deep">{findChallenge(c.id)?.title[lang]}: {t("aAskedShort", { date: date(c.asked) })}</span>)}
  </>;
}

export function PlanEditor({ id, name, plan, mama, challenges }: { id: string; name: string; plan: PlanInfo; mama: PlanInfo; challenges: Owned }) {
  const { t } = useApp(), date = useDate();
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" aria-haspopup="dialog" aria-label={`${t("aChange")}: ${name}`} onClick={() => setOpen(true)} className="btn-quiet px-3.5! text-sm whitespace-nowrap">{t("aChange")}</button>
    {open && <Sheet labelledBy="plan-h" onClose={() => setOpen(false)}><h2 id="plan-h" className="display px-5 pt-6 pr-16 text-2xl wrap-anywhere">{name}</h2>{(["premium", "mama"] as const).map((kind) => <Editor key={kind} {...{ id, name, kind, date }} plan={kind === "mama" ? mama : plan} onDone={() => setOpen(false)} />)}<ChallengeRights {...{ id, challenges, date }} /></Sheet>}
  </>;
}

function Editor({ id, name, kind, plan, date, onDone }: { id: string; name: string; kind: PlanKind; plan: PlanInfo; date: (iso: string) => string; onDone: () => void }) {
  const { t } = useApp();
  const now = adminDay(new Date()), from = (plan.active && plan.until) || now;
  // null: no end date.
  const [until, setUntil] = useState<string | null>(plan.active && !plan.trial ? plan.until ?? null : addMonths(from, 1));
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  async function send(to: Parameters<typeof setPlan>[2]) {
    setBusy(true); setFailed(false);
    const ok = await setPlan(id, kind, to).catch((e) => { console.error(e); return false; });
    setBusy(false);
    if (ok) onDone(); else setFailed(true);
  }
  const chip = "btn-quiet aria-pressed:bg-rose! aria-pressed:text-on!";
  const facts = [[t("aPlan"), t(plan.trial ? "aTrial" : plan.active ? "aActive" : "aClosed")], ...(plan.since ? [[t("aStart"), date(plan.since)], [t(plan.active ? "aEnd" : "aEndedOn"), plan.until ? date(plan.until) : t("aNoEnd")]] : [])];
  return (
    <form aria-labelledby={`${kind}-h`} className="grid gap-5 px-5 py-6 not-first-of-type:border-t not-first-of-type:border-line" onSubmit={(e) => { e.preventDefault(); send({ until }); }}>
      <h3 id={`${kind}-h`} className="font-semibold">{t(kind === "mama" ? "mmName" : "premium")}, {PRICES[kind]} {t("prMonth")}</h3>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">{facts.map(([k, v]) => <div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
      <div>
        <label className="label" htmlFor={`${kind}-until`}>{t("aLastDay")}</label>
        <input id={`${kind}-until`} className="input" type="date" min={now} max="2099-12-31" required={until !== null} value={until ?? ""} onChange={(e) => setUntil(e.target.value)} />
        <div className="mt-3 flex flex-wrap gap-2">
          {([[1, "aMonth"], [3, "aMonths3"], [12, "aYear"]] as const).map(([n, k]) => <button key={n} type="button" aria-pressed={until === addMonths(from, n)} className={chip} onClick={() => setUntil(addMonths(from, n))}>{t(k)}</button>)}
          <button type="button" aria-pressed={until === null} className={chip} onClick={() => setUntil(null)}>{t("aNoEnd")}</button>
        </div>
      </div>
      <p role="alert" className={failed ? "text-sm font-semibold text-rose-deep" : "hidden"}>{failed && t("aPlanFailed")}</p>
      <div className="flex flex-wrap gap-3">
        <button className="btn" disabled={busy}>{t(plan.active && !plan.trial ? "save" : kind === "mama" ? "mmGive" : "aGive")}</button>
        {plan.active && <button type="button" className="btn-quiet" disabled={busy} onClick={() => { if (confirm(t(kind === "mama" ? "mmEndSure" : "aToFreeSure", { name }))) send("free"); }}>{t(kind === "mama" ? "mmEnd" : "aToFree")}</button>}
        {!plan.active && plan.asked && <button type="button" className="btn-quiet" disabled={busy} onClick={() => send("free")}>{t("aDecline")}</button>}
      </div>
    </form>
  );
}

/** Challenges are paid once, so they are open or closed, with no last day. */
function ChallengeRights({ id, challenges, date }: { id: string; challenges: Owned; date: (iso: string) => string }) {
  const { t, lang } = useApp();
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  async function send(challenge: string, open: boolean) {
    setBusy(true); setFailed(false);
    setFailed(!(await setChallenge(id, challenge, open).catch((e) => { console.error(e); return false; })));
    setBusy(false);
  }
  return (
    <section aria-labelledby="ch-h" className="border-t border-line px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <h3 id="ch-h" className="font-semibold">{t("challenges")}</h3>
      <ul className="divide-y divide-line">{challenges.map((c) => { const info = findChallenge(c.id)!; return (
        <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"><span className="min-w-0 flex-1 basis-40"><span className="block font-semibold">{info.title[lang]}, {info.price}</span><span className={`block text-sm ${c.asked ? "font-semibold text-rose-deep" : "text-muted"}`}>{c.open ? t("aOpenedOn", { date: date(c.open) }) : c.asked ? t("aAskedShort", { date: date(c.asked) }) : t("aClosed")}</span></span>
          {!c.open && <button type="button" className="btn" disabled={busy} onClick={() => send(c.id, true)}>{t("aOpen")}</button>}
          {(c.open || c.asked) && <button type="button" className="btn-quiet" disabled={busy} onClick={() => { if (!c.open || confirm(t("aCloseSure"))) send(c.id, false); }}>{t(c.open ? "aClose" : "aDecline")}</button>}</li>); })}</ul>
      <p role="alert" className={failed ? "text-sm font-semibold text-rose-deep" : "hidden"}>{failed && t("aPlanFailed")}</p>
    </section>
  );
}
