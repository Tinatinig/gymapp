"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { authClient, authError, useSession } from "@/lib/auth-client";
import { dayName, formatDate, LANG_NAMES, type Key } from "@/lib/i18n";
import { calories, GYM_DAYS, pace, type Profile } from "@/lib/plan";
import { adminDay, type Mama, type Premium } from "@/lib/premium";
import { disablePush, enablePush, pushProblem, syncPush } from "@/lib/push-client";
import type { ReminderSettings } from "@/lib/reminders";
import { clearAll, update, useStore, type State } from "@/lib/store";
import { readTheme, type Theme } from "@/lib/theme";
import { ALLERGENS, DIETS, EQUIPMENT, LEVELS } from "@/lib/types";
import { AccountActions } from "./account-card";
import { useApp } from "./context";
import { Dial } from "./dial";
import { RANGES } from "./onboarding";
import { SettingLink, SettingRow } from "./setting-row";
import { LangLinks } from "./shell";
import { SignOut } from "./sign-out";
import { onTheme, THEME_KEY, ThemeChoice } from "./theme";
import { Choices, Icon, Skeleton } from "./ui";
import { WeightGoal } from "./weight-goal";
import { Swell } from "./waves";
import { list } from "./workout-bits";

export function Settings() {
  const s = useStore();
  const { t } = useApp();
  return s ? <Inner s={s} /> : <Skeleton label={t("loading")} />;
}

const Toggle = ({ label, text, on, onChange, children }: { label: string; text?: string; on: boolean; onChange: (v: boolean) => void; children?: ReactNode }) => (
  <div className="border-t border-line pt-4">
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4"><span><span className="font-semibold">{label}</span>{text && <span className="block text-sm text-muted">{text}</span>}</span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-[#b9aca8] dark:bg-[#8a757d] transition-colors after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-card after:transition-transform peer-checked:bg-sage-deep peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-rose" /></label>
    {on && children && <div className="mt-2 flex flex-wrap items-end gap-4">{children}</div>}
  </div>
);

/** Who she is, on a wave. */
function Head() {
  const { t, lang } = useApp();
  const { data, isPending } = useSession(), user = data?.user;
  const joined = user && adminDay(new Date(user.createdAt));
  return (
    <section className="relative isolate -mx-4 -mt-4 overflow-hidden bg-plum text-white sm:mx-0 sm:mt-0 sm:rounded-[2rem]">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 text-rose-panel"><Swell /><div className="h-6 bg-current" /></div>
      <div className="flex min-h-52 flex-wrap items-center gap-x-6 gap-y-4 px-5 pt-7 pb-16 sm:px-9">
        <span aria-hidden="true" className="display grid size-20 shrink-0 place-items-center rounded-full bg-white text-4xl text-[#3d0f52] sm:size-24">{user ? [...(user.name || user.email)][0].toUpperCase() : <Icon name="account" size={40} />}</span>
        <div className={`min-w-0 flex-1 basis-52 ${isPending ? "invisible" : ""}`}>
          <h1 className="display text-3xl wrap-anywhere sm:text-4xl">{user ? user.name || user.email : t("sYou")}</h1>
          <p className="mt-1 text-white/85">{joined ? t("sSince", { date: `${formatDate(joined, lang)} ${joined.slice(0, 4)}` }) : t("accountText")}</p>
          {!user && <div className="mt-4 flex flex-wrap gap-3"><Link className="btn bg-white! text-[#250b30]!" href={`/${lang}/sign-up`}>{t("signUp")}</Link><Link className="btn border border-white/50 bg-transparent! text-white!" href={`/${lang}/sign-in`}>{t("signIn")}</Link></div>}
        </div>
      </div>
    </section>
  );
}

const Group = ({ id, title, open, children }: { id: string; title: string; open: boolean; children: ReactNode }) => (
  <section aria-labelledby={id}><h2 id={id} className="display mb-3 text-2xl">{title}</h2><ul className="settings grid gap-2.5" data-staged={open || undefined}>{children}</ul></section>
);
const gear = EQUIPMENT.filter((e) => e !== "mat" && e !== "chair");

/** Everything is saved as she changes it, and only one row is open at a time. */
function Inner({ s }: { s: State }) {
  const { t, lang } = useApp();
  const session = useSession(), user = session.data?.user;
  const [row, setRow] = useState<string | null>(null);
  const theme = useSyncExternalStore<Theme>(onTheme, readTheme, () => "auto");
  const at = (id: string) => ({ open: row === id, onToggle: () => setRow(row === id ? null : id) });
  // A failed save must show even while its row is closed.
  const [unsaved, setUnsaved] = useState(false), [pushFailed, setPushFailed] = useState(false);
  useEffect(() => {
    const on = { "account-sync-failed": () => setUnsaved(true), "account-synced": () => setUnsaved(false), "push-sync-failed": () => setPushFailed(true), "push-synced": () => setPushFailed(false) };
    Object.entries(on).forEach(([name, f]) => window.addEventListener(name, f));
    return () => Object.entries(on).forEach(([name, f]) => window.removeEventListener(name, f));
  }, []);
  const p = s.profile, r = s.reminders;
  const save = (x: Partial<Profile>) => update((s) => (s.profile ? { profile: { ...s.profile, ...x }, ...(x.days && x.days !== s.profile.days && { reminders: { ...s.reminders, gym: { ...s.reminders.gym, days: GYM_DAYS[x.days] } } }) } : {}));
  const dial = (k: keyof typeof RANGES, label: Key, unit?: Key, step?: number) => p && <Dial label={t(label)} unit={unit && t(unit)} value={p[k]} min={RANGES[k][0]} max={RANGES[k][1]} step={step} onChange={(v) => save({ [k]: v })} />;
  const active = [r.water.on, r.gym.on, r.period.on].filter(Boolean).length, kcal = p && calories(p), ends = (user as Premium | undefined)?.premiumUntil, day = (at: Premium["premiumUntil"]) => (at ? adminDay(new Date(at)) : null);
  // Mama Premium opens Premium too, so an old last day of Premium itself must not show.
  const until = day(ends) && day(ends)! >= adminDay(new Date()) ? day(ends) : null, mamaUntil = day((user as Mama | undefined)?.mamaUntil);
  return (
    <div className="mx-auto grid max-w-2xl gap-9">
      <Head />
      <Group id="you-h" title={t("sAbout")} open={!!row}>
        {!p ? <SettingLink icon="account" title={t("sSetUp")} value={t("profileText")} href={`/${lang}/onboarding`} /> : <>
          <SettingRow icon="target" title={t("pGoal")} value={t(p.goal)} stamp={[p.goal, p.change]} {...at("goal")}>
            <Choices hideLabel label={t("obGoal")} value={p.goal} onChange={(goal) => save({ goal })} options={(["lose", "gain", "maintain", "flexibility"] as const).map((value) => ({ value, label: t(value), hint: t(`g_${value}`) }))} />
            <WeightGoal key={p.goal} p={p} onChange={(change) => save({ change })} />
            {pace(p) && <p className="text-sm text-muted">{t("wgRemake")}</p>}
          </SettingRow>
          <SettingRow icon="workouts" title={t("sTraining")} value={`${t(p.level)}, ${t("perWeek", { n: p.days }).toLowerCase()}`} stamp={[p.level, p.days]} {...at("training")}>
            <Choices label={t("obLevel")} value={p.level} onChange={(level) => save({ level })} options={LEVELS.map((value) => ({ value, label: t(value) }))} />
            <Choices label={t("obDays")} value={p.days} onChange={(days) => save({ days })} options={[2, 3, 4, 5, 6].map((value) => ({ value, label: String(value) }))} />
          </SettingRow>
          <SettingRow icon="gear" title={t("equipment")} value={p.equipment.length ? list(p.equipment, t) : t("noEquipment")} stamp={p.equipment} {...at("gear")}>
            <Choices multi label={t("obEquipment")} value={p.equipment} onChange={(equipment) => save({ equipment })} options={gear.map((value) => ({ value, label: t(value as "bench") }))} />
          </SettingRow>
          <SettingRow icon="account" title={t("body")} value={`${t("age")} ${p.age}, ${p.height} ${t("cm")}, ${p.weight} ${t("kg")}${p.maternity === "none" ? "" : `, ${t(`m_${p.maternity}`).toLowerCase()}`}`} stamp={[p.age, p.height, p.weight, p.maternity]} {...at("body")}>
            {dial("age", "age")}{dial("height", "height", "cm")}{dial("weight", "weight", "kg", 0.5)}
            {kcal && <p className="rounded-2xl bg-sage px-4 py-3 text-sm text-sage-ink">{t("dailyEstimate")}: {t("perDay", { n: kcal })}</p>}
            <Choices label={t("maternity")} value={p.maternity} onChange={(maternity) => save({ maternity, motherDate: undefined })} options={(["none", "pregnant", "postpartum"] as const).map((value) => ({ value, label: t(`m_${value}`) }))} />
            {p.maternity !== "none" && <p role="note" className="rounded-2xl bg-blush/60 px-4 py-3 text-sm">{t("maternityWarn")}</p>}
            {p.maternity !== "none" && <Link href={`/${lang}/mama`} className="btn-quiet justify-self-start">{t("mother")}<Icon name="forward" size={18} /></Link>}
          </SettingRow>
          <SettingRow icon="cycle" title={t("cycle")} value={p.maternity === "pregnant" ? t("m_pregnant") : `${p.cycleLength} ${t("daysUnit")}, ${t("periodLen").toLowerCase()} ${p.periodLength}`} stamp={[p.cycleLength, p.periodLength]} {...at("cycle")}>
            {p.maternity === "pregnant" ? <p className="text-muted">{t("pregnantPaused")}</p> : <>{dial("cycleLength", "cycleLen", "daysUnit")}{dial("periodLength", "periodLen", "daysUnit")}<Link href={`/${lang}/cycle`} className="btn-quiet justify-self-start">{t("sLogPeriod")}<Icon name="forward" size={18} /></Link></>}
          </SettingRow>
          <SettingRow icon="meals" title={t("sFood")} value={`${t(p.diet)}${p.allergies.length ? `. ${t("without", { list: list(p.allergies, t).toLowerCase() })}` : ""}`} stamp={[p.diet, p.allergies]} {...at("food")}>
            <Choices label={t("obFood")} value={p.diet} onChange={(diet) => save({ diet })} options={DIETS.map((value) => ({ value, label: t(value) }))} />
            <Choices multi label={t("allergies")} value={p.allergies} onChange={(allergies) => save({ allergies })} options={ALLERGENS.map((value) => ({ value, label: t(value as "dairy") }))} />
          </SettingRow></>}
      </Group>
      <Group id="app-h" title={t("sApp")} open={!!row}>
        <SettingRow icon="bell" title={t("reminders")} value={s.push ? pushFailed ? t("pushSyncFailed") : t("sRemOn", { n: active }) : t("sRemOff")} stamp={[r, s.push]} {...at("reminders")}><Reminders s={s} /></SettingRow>
        <SettingRow icon="moon" title={t("thTitle")} value={t(THEME_KEY[theme])} stamp={theme} {...at("theme")}><ThemeChoice /></SettingRow>
        <SettingRow icon="globe" title={t("language")} value={LANG_NAMES[lang]} stamp={lang} {...at("language")}><LangLinks className="-mx-3" /></SettingRow>
      </Group>
      <Group id="account-h" title={t("account")} open={!!row}>
        <SettingLink icon="star" title={t("premium")} href={`/${lang}/premium`} value={user?.premium ? (until ? t(user.trial ? "trUntil" : "aUntil", { date: `${formatDate(until, lang)} ${until.slice(0, 4)}` }) : t("sPremiumOn")) : t(!user || user.canTry ? "trFree" : user.asked ? "prAsked" : "sPremiumOff")} />
        {(user?.mama || (p && p.maternity !== "none")) && <SettingLink icon="star" title={t("mmName")} href={`/${lang}/mama#plan`} value={user?.mama ? (mamaUntil ? t(user.mamaTrial ? "trUntil" : "aUntil", { date: `${formatDate(mamaUntil, lang)} ${mamaUntil.slice(0, 4)}` }) : t("sPremiumOn")) : t(!user || user.canTryMama ? "trFree" : user.mamaAsked ? "prAsked" : "sPremiumOff")} />}
        <SettingLink icon="mail" title={t("contact")} value={t("ctWrite")} href={`/${lang}/contact`} />
        {user && <SettingRow icon="account" title={t("name")} value={user.name} stamp={user.name} {...at("name")}><NameForm key={user.name} name={user.name} /></SettingRow>}
        {user && <SettingRow icon="lock" title={t("sSignIn")} value={unsaved ? t("syncFailed") : user.email} stamp={user.email} {...at("account")}><AccountActions /></SettingRow>}
        {user && <li className="setting overflow-clip rounded-[1.75rem] bg-card"><SignOut userId={user.id} className="flex min-h-18 w-full items-center justify-center gap-2.5 px-5 font-semibold text-rose-deep transition-colors hover:bg-blush disabled:opacity-60" /></li>}
        {!session.isPending && !user && <SettingRow icon="lock" title={t("yourData")} value={t("sHere")} stamp={0} {...at("data")}><OwnData push={s.push} /></SettingRow>}
      </Group>
    </div>
  );
}

function NameForm({ name }: { name: string }) {
  const { t } = useApp();
  const [busy, setBusy] = useState(false), [error, setError] = useState<Key | null>(null);
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = String(new FormData(e.currentTarget).get("name")).trim();
    if (!next || next === name) return;
    setBusy(true); setError(null);
    try { const { error } = await authClient.updateUser({ name: next }); if (error) setError(authError(error)); } catch (e) { console.warn(e); setError("authFailed"); }
    setBusy(false);
  }
  return <form className="grid gap-3" onSubmit={send}><label><span className="label">{t("name")}</span><input className="input" name="name" defaultValue={name} autoComplete="given-name" required maxLength={60} /></label>
    {error && <p role="alert" className="text-sm font-semibold text-rose-deep">{t(error)}</p>}<button className="btn justify-self-start px-8!" disabled={busy}>{t("save")}</button></form>;
}

function OwnData({ push }: { push: boolean }) {
  const { t } = useApp();
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  async function remove() {
    if (!confirm(t("deleteConfirm"))) return;
    setBusy(true); setFailed(false);
    try { if (push) await disablePush(); clearAll(); } catch (e) { console.error(e); setFailed(true); }
    setBusy(false);
  }
  return <><p className="text-sm text-muted">{t("yourDataText")}</p>{failed && <p role="alert" className="text-sm font-semibold text-rose-deep">{t("deleteFailed")}</p>}<button type="button" className="btn-quiet justify-self-start text-rose-deep" disabled={busy} onClick={remove}>{t("deleteAll")}</button></>;
}

function Reminders({ s }: { s: State }) {
  const { t, lang } = useApp();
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
  return <>
    <p className="text-sm text-muted">{t("remindersText")}</p>
    <div className="flex flex-wrap items-center gap-3">
      {s.push ? <><span className="tag">{t("pushOn")}</span><button type="button" className="btn-quiet" disabled={busy} onClick={() => run(async () => { await syncPush(s, lang, true); return "testSent"; }, "pushFailed")}>{t("testPush")}</button><button type="button" className="btn-quiet" disabled={busy} onClick={turnOff}>{t("disablePush")}</button></>
        : <button type="button" className="btn" disabled={busy} onClick={turnOn}>{t("enablePush")}</button>}
    </div>
    <p role="status" className={msg ? "rounded-2xl bg-sand px-4 py-3 text-sm" : "hidden"}>{msg && t(msg)}</p>
    <Toggle label={t("r_water")} on={r.water.on} onChange={(on) => set("water", { on })}>
      <label><span className="label">{t("every")}</span><select className="input" value={r.water.every} onChange={(e) => set("water", { every: +e.target.value })}>{[60, 90, 120, 180, 240].map((m) => <option key={m} value={m}>{t("hours", { n: m / 60 })}</option>)}</select></label>
    </Toggle>
    <Toggle label={t("r_gym")} on={r.gym.on} onChange={(on) => set("gym", { on })}>
      <Choices multi label={t("days")} value={r.gym.days} onChange={(days) => set("gym", { days })} options={[1, 2, 3, 4, 5, 6, 0].map((d) => ({ value: d, label: dayName(d, lang) }))} />{time(t("time"), r.gym.time, (v) => set("gym", { time: v }))}
    </Toggle>
    <Toggle label={t("r_period")} text={t("r_periodText")} on={r.period.on} onChange={(on) => set("period", { on })} />
    <div className="border-t border-line pt-4"><h3 className="font-semibold">{t("quiet")}</h3><p className="mb-3 text-sm text-muted">{t("quietText")}</p><div className="flex flex-wrap gap-4">{time(t("from"), r.quiet.from, (from) => set("quiet", { from }))}{time(t("to"), r.quiet.to, (to) => set("quiet", { to }))}</div></div>
  </>;
}
