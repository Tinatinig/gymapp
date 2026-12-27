"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { dayName, type Key } from "@/lib/i18n";
import { disablePush, enablePush, pushProblem, syncPush } from "@/lib/push-client";
import type { ReminderSettings } from "@/lib/reminders";
import { clearAll, update, useStore, type State } from "@/lib/store";
import { useSession } from "@/lib/auth-client";
import { AccountCard } from "./account-card";
import { useApp } from "./context";
import { LangLinks } from "./shell";
import { ThemeChoice } from "./theme";
import { Choices, PageHead, Skeleton } from "./ui";

export function Settings() {
  const s = useStore();
  const { t } = useApp();
  return s ? <Inner s={s} /> : <Skeleton label={t("loading")} />;
}

const Toggle = ({ label, text, on, onChange, children }: { label: string; text?: string; on: boolean; onChange: (v: boolean) => void; children?: ReactNode }) => (
  <div className="border-t border-line py-3">
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4"><span><span className="font-semibold">{label}</span>{text && <span className="block text-sm text-muted">{text}</span>}</span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-[#b9aca8] dark:bg-[#8a757d] transition-colors after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-card after:transition-transform peer-checked:bg-sage-deep peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-rose" /></label>
    {on && children && <div className="mt-2 flex flex-wrap items-end gap-4">{children}</div>}
  </div>
);

function Inner({ s }: { s: State }) {
  const { t, lang } = useApp();
  const session = useSession();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Key | null>(() => (s.push ? null : (() => { const p = pushProblem(); return p === "pushDenied" ? null : p; })()));
  const r = s.reminders;
  const set = <K extends keyof ReminderSettings>(k: K, v: Partial<ReminderSettings[K]>) => update((s) => ({ reminders: { ...s.reminders, [k]: { ...s.reminders[k], ...v } } }));
  useEffect(() => {
    const f = () => setMsg("pushSyncFailed");
    window.addEventListener("push-sync-failed", f);
    return () => window.removeEventListener("push-sync-failed", f);
  }, []);

  async function run(job: () => Promise<Key | null>, failed: Key) {
    setBusy(true); setMsg(null);
    try { setMsg(await job()); } catch (e) { console.error(e); setMsg(failed); }
    setBusy(false);
  }
  const turnOn = () => run(async () => {
    const problem = await enablePush();
    if (problem) return problem;
    await syncPush(s, lang, true);
    update({ push: true });
    return "testSent";
  }, "pushFailed");
  const turnOff = () => run(async () => { await disablePush(); update({ push: false }); return null; }, "pushSyncFailed");
  const time = (label: string, value: string, on: (v: string) => void) => <label><span className="label">{label}</span><input type="time" className="input w-32!" value={value} onChange={(e) => e.target.value && on(e.target.value)} /></label>;

  return (
    <div className="mx-auto grid max-w-2xl gap-4">
      <PageHead title={t("settings")} />
      <AccountCard />
      <section className="card flex items-center justify-between gap-4"><div><h2 className="font-semibold">{t("profile")}</h2><p className="text-sm text-muted">{t("profileText")}</p></div><Link className="btn-quiet" href={`/${lang}/onboarding`}>{t("edit")}</Link></section>
      <section className="card">
        <h2 className="font-semibold">{t("reminders")}</h2><p className="text-sm text-muted">{t("remindersText")}</p>
        <div className="my-4 flex flex-wrap items-center gap-3">
          {s.push ? <><span className="tag">{t("pushOn")}</span><button className="btn-quiet" disabled={busy} onClick={() => run(async () => { await syncPush(s, lang, true); return "testSent"; }, "pushFailed")}>{t("testPush")}</button><button className="btn-quiet" disabled={busy} onClick={turnOff}>{t("disablePush")}</button></>
            : <button className="btn" disabled={busy} onClick={turnOn}>{t("enablePush")}</button>}
        </div>
        <p role="status" className={msg ? "mb-4 rounded-2xl bg-sand px-4 py-3 text-sm" : ""}>{msg && t(msg)}</p>
        <Toggle label={t("r_water")} on={r.water.on} onChange={(on) => set("water", { on })}>
          <label><span className="label">{t("every")}</span><select className="input" value={r.water.every} onChange={(e) => set("water", { every: +e.target.value })}>{[60, 90, 120, 180, 240].map((m) => <option key={m} value={m}>{t("hours", { n: m / 60 })}</option>)}</select></label>
        </Toggle>
        <Toggle label={t("r_gym")} on={r.gym.on} onChange={(on) => set("gym", { on })}>
          <Choices multi label={t("days")} value={r.gym.days} onChange={(days) => set("gym", { days })} options={[1, 2, 3, 4, 5, 6, 0].map((d) => ({ value: d, label: dayName(d, lang) }))} />{time(t("time"), r.gym.time, (v) => set("gym", { time: v }))}
        </Toggle>
        <Toggle label={t("r_period")} text={t("r_periodText")} on={r.period.on} onChange={(on) => set("period", { on })} />
        <div className="border-t border-line pt-4"><h3 className="font-semibold">{t("quiet")}</h3><p className="mb-3 text-sm text-muted">{t("quietText")}</p><div className="flex flex-wrap gap-4">{time(t("from"), r.quiet.from, (from) => set("quiet", { from }))}{time(t("to"), r.quiet.to, (to) => set("quiet", { to }))}</div></div>
      </section>
      <section className="card"><h2 className="mb-3 font-semibold">{t("thTitle")}</h2><ThemeChoice /></section>
      <section className="card"><h2 className="mb-2 font-semibold">{t("language")}</h2><LangLinks className="-mx-3" /></section>
      {!session.isPending && !session.data && <section className="card"><h2 className="font-semibold">{t("yourData")}</h2><p className="mt-1 mb-4 text-sm text-muted">{t("yourDataText")}</p>
        <button className="btn-quiet text-rose-deep" disabled={busy} onClick={() => { if (confirm(t("deleteConfirm"))) run(async () => { if (s.push) await disablePush(); clearAll(); return null; }, "deleteFailed"); }}>{t("deleteAll")}</button></section>}
    </div>
  );
}
