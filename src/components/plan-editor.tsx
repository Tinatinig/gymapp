"use client";
import { useState } from "react";
import { setAdmin, setChallenge, setPlan } from "@/app/[lang]/admin/actions";
import { findChallenge } from "@/lib/challenges";
import { formatDate } from "@/lib/i18n";
import { addMonths, adminDay, type PlanInfo } from "@/lib/premium";
import { useApp } from "./context";
import { Sheet } from "./sheet";

/** A user's plan in the admin list, and the window that changes it. */
type Owned = { id: string; open?: string; asked?: string }[];
/** Given only to an owner, who chooses the admins. */
type AdminState = { role?: "owner" | "admin"; verified: boolean };
export function PlanEditor({ id, name, plan, challenges, admin }: { id: string; name: string; plan: PlanInfo; challenges: Owned; admin?: AdminState }) {
  const { t, lang } = useApp();
  const [open, setOpen] = useState(false);
  const date = (iso: string) => `${formatDate(iso, lang)} ${iso.slice(0, 4)}`;
  return <>
    {plan.active ? <span className="inline-block rounded-full bg-rose px-2.5 py-0.5 text-xs font-semibold text-on">{t(plan.trial ? "aTrial" : "premium")}</span> : t("aFree")}
    {plan.since && <span className="block text-muted">{plan.active ? plan.until ? t("aUntil", { date: date(plan.until) }) : t("aNoEnd") : t("aEnded", { date: date(plan.until!) })}</span>}
    {plan.left !== undefined && <span className={`block ${plan.left <= 7 ? "font-semibold text-rose-deep" : "text-muted"}`}>{t("aLeft", { n: plan.left })}</span>}
    {plan.asked && <span className="block font-semibold text-rose-deep">{t("aAskedOn", { date: date(plan.asked) })}</span>}
    {challenges.map((c) => (c.open || c.asked) && <span key={c.id} className={`block ${c.open ? "" : "font-semibold text-rose-deep"}`}>{findChallenge(c.id)?.title[lang]}: {c.open ? t("aOpened") : t("aAskedShort", { date: date(c.asked!) })}</span>)}
    <button type="button" aria-haspopup="dialog" aria-label={`${t("aChange")}: ${name}`} onClick={() => setOpen(true)} className="flex min-h-11 items-center text-left font-semibold text-rose hover:underline">{t("aChange")}</button>
    {open && <Sheet labelledBy="plan-h" onClose={() => setOpen(false)}><Editor {...{ id, name, plan, date }} onDone={() => setOpen(false)} /><ChallengeRights {...{ id, challenges, date }} />{admin && <AdminRights {...{ id, name, admin }} />}</Sheet>}
  </>;
}

function Editor({ id, name, plan, date, onDone }: { id: string; name: string; plan: PlanInfo; date: (iso: string) => string; onDone: () => void }) {
  const { t } = useApp();
  const now = adminDay(new Date()), from = (plan.active && plan.until) || now;
  // null: no end date.
  const [until, setUntil] = useState<string | null>(plan.active && !plan.trial ? plan.until ?? null : addMonths(from, 1));
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  async function send(to: Parameters<typeof setPlan>[1]) {
    setBusy(true); setFailed(false);
    const ok = await setPlan(id, to).catch((e) => { console.error(e); return false; });
    setBusy(false);
    if (ok) onDone(); else setFailed(true);
  }
  const chip = "btn-quiet aria-pressed:bg-rose! aria-pressed:text-on!";
  const facts = [[t("aPlan"), t(plan.trial ? "aTrial" : plan.active ? "premium" : "aFree")], ...(plan.since ? [[t("aStart"), date(plan.since)], [t(plan.active ? "aEnd" : "aEndedOn"), plan.until ? date(plan.until) : t("aNoEnd")]] : [])];
  return (
    <form className="grid gap-5 px-5 py-6" onSubmit={(e) => { e.preventDefault(); send({ until }); }}>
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
        <button className="btn" disabled={busy}>{t(plan.active && !plan.trial ? "save" : "aGive")}</button>
        {plan.active && <button type="button" className="btn-quiet" disabled={busy} onClick={() => { if (confirm(t("aToFreeSure", { name }))) send("free"); }}>{t("aToFree")}</button>}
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

function AdminRights({ id, name, admin: { role, verified } }: { id: string; name: string; admin: AdminState }) {
  const { t } = useApp();
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false), on = !!role;
  async function send() {
    if (!confirm(t(on ? "aAdminOffSure" : "aAdminOnSure", { name }))) return;
    setBusy(true); setFailed(false);
    setFailed(!(await setAdmin(id, !on).catch((e) => { console.error(e); return false; })));
    setBusy(false);
  }
  return (
    <section aria-labelledby="ad-h" className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="min-w-0 flex-1 basis-40"><h3 id="ad-h" className="font-semibold">{t("aAdminAccess")}</h3>
        <p className="text-sm text-muted">{t(role === "owner" ? "aOwnerText" : on ? "aAdminOn" : verified ? "aAdminOff" : "aAdminGoogle")}</p></div>
      {role !== "owner" && (on || verified) && <button type="button" className={on ? "btn-quiet" : "btn"} disabled={busy} onClick={send}>{t(on ? "aTurnOff" : "aTurnOn")}</button>}
      <p role="alert" className={failed ? "w-full text-sm font-semibold text-rose-deep" : "hidden"}>{failed && t("ctFailed")}</p>
    </section>
  );
}
