"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/lib/auth-client";
import { isDate } from "@/lib/dates";
import { formatDate, type Key } from "@/lib/i18n";
import { motherDates, motherWeek, RELIEF, STAGES, stageOf, suitsWeek } from "@/lib/mama";
import { FULL_LIMIT } from "@/lib/personal-types";
import { adminDay, PRICES, type Mama } from "@/lib/premium";
import { update, useStore, useToday, type State } from "@/lib/store";
import type { Program, Workout } from "@/lib/types";
import { useApp } from "./context";
import { WorkoutPhoto } from "./media";
import { Move } from "./move";
import { ErrorNote } from "./personal";
import { NEXT_KEY } from "./premium";
import { pickToday } from "./today";
import { Choices, Icon, Skeleton } from "./ui";
import { Swell } from "./waves";
import { WorkoutCard } from "./workout-bits";

type Kind = "pregnant" | "postpartum";
type Content = { workouts: Workout[]; programs: Program[] };
const white = "btn min-h-13! bg-white! px-8! text-lg text-[#250b30]!";

export function MamaPage(props: Content) {
  const s = useStore(), { t } = useApp();
  return s ? <Page s={s} {...props} /> : <Skeleton label={t("loading")} />;
}

function Page({ s, workouts, programs }: Content & { s: State }) {
  const { t, lang, unlocked, locked, mama } = useApp();
  const now = useToday(), saved = s.profile?.maternity === "none" ? null : s.profile;
  // Someone without a profile, or not pregnant herself, can look around. That choice is not saved.
  const [look, setLook] = useState<{ maternity: Kind; motherDate?: string }>({ maternity: "pregnant" });
  const me = saved ? { maternity: saved.maternity as Kind, motherDate: saved.motherDate } : look;
  const save = (x: { maternity: Kind; motherDate?: string }) => { if (saved) update((s) => ({ profile: { ...s.profile!, ...x } })); else setLook(x); };
  const kind = me.maternity, week = motherWeek(me, now), stage = stageOf(me, now), [min, max] = motherDates(kind, now);
  const bad = !!me.motherDate && (me.motherDate < min || me.motherDate > max);
  const program = (id: string) => programs.find((p) => p._id === id), workout = (id: string) => workouts.find((w) => w._id === id);
  const path = [...(kind === "pregnant" ? [{ id: "free" as const, program: "prenatal-4-weeks" }] : []), ...STAGES.filter((x) => x.of === kind)];
  const today = saved && pickToday(s, workouts, now, unlocked, locked, t, lang);
  const sessions = workouts.filter((w) => w.type === (kind === "pregnant" ? "prenatal" : "postnatal") && !RELIEF.includes(w._id) && (week === null || suitsWeek(w._id, week))).sort((a, b) => +locked(a) - +locked(b));
  const lines = (k: `mx_${Kind}` | `mf_${Kind}`) => <ul className="mt-3 grid gap-2.5">{t(k).split("|").map((x) => <li key={x} className="flex gap-3"><span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-rose" />{x}</li>)}</ul>;
  const h2 = "display text-3xl sm:text-4xl";
  return (
    <div className="grid grid-cols-1 gap-12 sm:gap-16">
      <section aria-labelledby="mama-h" className="relative isolate -mx-4 -mt-4 overflow-hidden bg-plum text-white sm:mx-0 sm:mt-0 sm:rounded-[2rem]">
        <div className="grid items-center gap-x-10 gap-y-6 px-5 py-6 sm:p-10 md:grid-cols-[1fr_1.1fr]">
          <div className="@container min-w-0"><h1 id="mama-h" className="display plum-title wrap-anywhere">{t("mother")}</h1><p className="mt-3 text-lg text-white/90">{t("mmText")}</p></div>
          <Move key={kind} id={kind === "pregnant" ? "Mama_Side_Stretch" : "Post_Bird_Dog"} images={[]} alt={t(`mmIs_${kind}`)} missing="" className="rounded-3xl! max-md:-order-1" />
          <div className="day rounded-3xl bg-card p-5 md:col-span-2 sm:p-6">
            <div className="grid items-end gap-x-8 gap-y-5 md:grid-cols-[auto_minmax(0,15rem)_1fr]">
              <Choices label={t("mmWhere")} value={kind} onChange={(maternity) => { if (maternity !== kind) save({ maternity, motherDate: undefined }); }} options={(["pregnant", "postpartum"] as const).map((value) => ({ value, label: t(`mmIs_${value}`) }))} />
              <label className="min-w-0"><span className="label">{t(kind === "pregnant" ? "mmDue" : "mmBorn")}</span>
                <input key={kind} className="input" type="date" min={min} max={max} defaultValue={me.motherDate ?? ""} aria-invalid={bad} aria-describedby="mama-week" onChange={(e) => { const d = e.target.value; if (!d || (isDate(d) && d >= min && d <= max)) save({ maternity: kind, motherDate: d || undefined }); }} /></label>
              <div id="mama-week" aria-live="polite">{week === null ? <p className="text-muted">{t(bad ? "mmDateBad" : "mmDateHint")}</p> : <>
                <p className="display text-2xl">{kind === "pregnant" ? t("mmWeek", { n: week }) : week ? t("mmWeekAfter", { n: week }) : t("mmFirstWeek")}</p>
                <p className="text-sm text-muted">{[stage && t(`ms_${stage.id}`), kind === "pregnant" && week < 40 && t("mmToGo", { n: 40 - week })].filter(Boolean).join(". ")}</p>
                {kind === "pregnant" && <span aria-hidden="true" className="mt-2 block h-2 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-rose" style={{ width: `${Math.min(100, week * 2.5)}%` }} /></span>}</>}</div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="now-h" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {today && <Link href={`/${lang}/workouts/${today.w._id}`} className="card group flex items-center gap-4 md:col-span-2"><WorkoutPhoto w={today.w} className="h-20 w-24! shrink-0 rounded-2xl sm:h-32 sm:w-52!" />
          <span className="min-w-0 flex-1"><span className="block text-sm text-muted">{t("mmToday")}</span><span className="display block text-lg wrap-anywhere group-hover:text-rose-deep sm:text-2xl">{today.w.title[lang]}</span><span className="block text-sm text-muted">{today.w.minutes} {t("min")}</span></span><span className="text-rose max-sm:hidden"><Icon name="forward" /></span></Link>}
        <div className="card p-6!"><h2 id="now-h" className="display text-xl sm:text-2xl">{t("mmNowTitle")}</h2><p className="mt-2">{t(`mn_${stage && stage.id !== "csection" ? stage.id : kind === "pregnant" ? "t2" : "p1"}`)}</p></div>
        <div className="card p-6!"><h2 className="display text-xl sm:text-2xl">{t("mmDaily")}</h2><p className="mt-2">{t("mmDailyText")}</p></div>
      </section>

      <section aria-labelledby="path-h"><h2 id="path-h" className={h2}>{t(`mmPath_${kind}`)}</h2>
        <ol className="mt-5 grid gap-3">{path.map((x) => {
          const p = program(x.program);
          if (!p) return null;
          const first = workout(p.week[0]), here = x.id !== "free" && !!stage && "from" in x && x.from === stage.from, shut = locked(p);
          return (
            <li key={x.id}><Link href={`/${lang}/programs/${p._id}`} aria-current={here ? "step" : undefined} className={`card group grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 p-3! sm:grid-cols-[13rem_minmax(0,1fr)_auto] sm:gap-x-6 ${here ? "outline-3 outline-rose" : ""}`}>
              {first && <WorkoutPhoto w={first} className="aspect-square rounded-2xl sm:aspect-3/2" />}
              <span className="min-w-0 pr-1"><span className="block text-sm text-muted">{t(x.id === "free" ? "mmFreeAny" : `mw_${x.id}`)}{here && <span className="font-semibold text-rose">. {t("mmNow")}</span>}</span>
                <span className="display block text-xl wrap-anywhere group-hover:text-rose-deep sm:text-2xl">{p.title[lang]}</span><span className="mt-1 block max-sm:hidden">{p.summary[lang]}</span><span className="block text-sm text-muted">{p.weeks} {t("weeks")}, {t("perWeek", { n: p.week.length })}</span></span>
              <span className="flex items-center gap-1.5 text-sm font-semibold max-sm:col-span-2 max-sm:px-1 sm:pr-3">{shut ? <><Icon name="lock" size={18} />{t("mmName")}</> : <span className="text-sage-deep">{t(p.premium ? "mc_yes" : "aFree")}</span>}</span>
            </Link></li>); })}</ol>
        <p className="mt-3 text-sm text-muted">{t("mmDumbbells")}</p>
      </section>

      <Offer workouts={workouts} programs={programs} />

      {kind === "pregnant" && <section aria-labelledby="relief-h"><h2 id="relief-h" className={`${h2} mb-5`}>{t("mmRelief")}</h2>
        <div className="grid gap-x-4 gap-y-7 sm:grid-cols-3">{RELIEF.map(workout).map((w) => w && <WorkoutCard key={w._id} w={w} locked={locked(w)} lang={lang} t={t} />)}</div></section>}
      <section aria-labelledby="all-h"><h2 id="all-h" className={`${h2} mb-5`}>{t("mmSingles")}</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-3">{sessions.map((w) => <WorkoutCard key={w._id} w={w} locked={locked(w)} lang={lang} t={t} />)}</div></section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="card p-6! sm:p-8!"><h2 className="display text-2xl">{t("mmStop")}</h2>{lines(`mx_${kind}`)}</div>
        <div className="card p-6! sm:p-8!"><h2 className="display text-2xl">{t("mmFirst")}</h2>{lines(`mf_${kind}`)}</div>
        <p className="text-sm text-muted md:col-span-2">{t("mmNotMedical")} {t("mmSources")}: {SOURCES[kind].map(([name, url], i) => <span key={url}>{i > 0 && ", "}<a href={url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{name}</a></span>)}.</p>
      </section>
      {mama && <p className="sr-only" role="status">{t("mmActive")}</p>}
    </div>
  );
}
const SOURCES: Record<Kind, [string, string][]> = {
  pregnant: [["NHS", "https://www.nhs.uk/pregnancy/keeping-well/exercise/"], ["Canadian guideline 2019", "https://csepguidelines.ca/?p=1037"]],
  postpartum: [["NHS", "https://www.nhs.uk/baby/support-and-services/keeping-fit-and-healthy-with-a-baby/"], ["NHS (caesarean)", "https://www.nhs.uk/conditions/caesarean-section/recovery/"], ["Canadian guideline 2025", "https://csepguidelines.ca/?p=3102"]],
};

/** What is free, what Mama Premium adds, and the button that opens it. */
function Offer({ workouts, programs }: Content) {
  const { t, lang, mama, canTryMama: canTry } = useApp();
  const router = useRouter(), { data, refetch } = useSession(), user = data?.user;
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  const trial = !!user?.mamaTrial, asked = !!user?.mamaAsked, ends = (user as Mama | undefined)?.mamaUntil, until = mama && ends ? formatDate(adminDay(new Date(ends)), lang) : null;
  async function send(trial: boolean) {
    setBusy(true); setFailed(false);
    try {
      const res = await fetch("/api/premium", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ plan: "mama", trial }) });
      if (!res.ok) throw new Error(`mama ${res.status}`);
      await refetch(); router.refresh();
    } catch (e) { console.warn(e); setFailed(true); }
    setBusy(false);
  }
  const n = (list: { premium: boolean }[], all: boolean) => String(list.filter((x) => all || !x.premium).length);
  const mark = (yes: boolean) => <span className={`relative inline-grid size-8 place-items-center rounded-full ${yes ? "bg-white text-[#250b30]" : "text-white/60"}`}>{yes ? <Icon name="check" size={18} /> : <span aria-hidden="true">–</span>}<span className="sr-only">{t(yes ? "mc_yes" : "mc_no")}</span></span>;
  const rows: [Key, string | boolean, string | boolean][] = [["mc_programs", n(programs, false), n(programs, true)], ["mc_sessions", n(workouts, false), n(workouts, true)], ["mc_week", false, true], ["mc_birth", false, true], ["mc_section", false, true], ["mc_relief", false, true], ["mc_all", false, true]];
  const open = mama && !trial, title = trial ? t("trOn", { date: until ?? "" }) : t(open ? "mmActive" : !canTry && asked ? "prAsked" : canTry ? "mmOffer" : "mmAskHead");
  const text: Key = trial ? (asked ? "mmAsked" : "mmOnText") : open ? "mmActiveText" : !user ? "mmAccount" : canTry ? "mmOfferText" : asked ? "mmAsked" : "mmAskText";
  return (
    <section id="plan" aria-labelledby="plan-h" className="relative isolate -mx-4 scroll-mt-24 overflow-hidden bg-plum text-white sm:mx-0 sm:rounded-[2rem]">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 text-rose-panel"><Swell /><div className="h-10 bg-current" /></div>
      <div className="grid gap-x-12 gap-y-8 px-5 pt-8 pb-14 sm:p-10 sm:pb-16 lg:grid-cols-[1fr_1.15fr]">
        <div className="grid content-start justify-items-start gap-4"><h2 id="plan-h" className="display text-3xl sm:text-4xl">{title}</h2><p className="text-lg text-white/90">{t(text)}</p>
          {!open && !trial && <p>{canTry && <span className="display block text-3xl sm:text-4xl">{t("trFree")}</span>}{canTry ? <span className="text-white/85">{t("mmThen")}</span> : <><span className="display text-4xl">{PRICES.mama}</span> <span className="text-white/85">{t("prMonth")}</span></>}</p>}
          {!user && !mama ? <div className="flex flex-wrap gap-3" onClick={() => { try { sessionStorage.setItem(NEXT_KEY, "mama"); } catch { /* private mode: she returns to the main page */ } }}><Link href={`/${lang}/sign-up`} className={white}>{t("signUp")}</Link><Link href={`/${lang}/sign-in`} className="btn min-h-13! border border-white/50 bg-transparent! px-7! text-white!">{t("signIn")}</Link></div>
            : !open && !(asked && !canTry) && <button type="button" className={white} disabled={busy} onClick={() => send(canTry)}>{t(canTry ? "trStart" : trial ? "mmKeep" : "mmAsk")}</button>}
          {failed && <div className="w-full text-ink"><ErrorNote error="peFailed" max={FULL_LIMIT} /></div>}
        </div>
        <table className="w-full self-start text-left"><caption className="sr-only">{t("mmCompare")}</caption>
          <thead><tr className="align-bottom"><td /><th scope="col" className="w-16 pb-2 text-center text-sm sm:w-24">{t("aFree")}</th><th scope="col" className="w-22 pb-2 text-center text-sm sm:w-28">{t("mmName")}</th></tr></thead>
          <tbody>{rows.map(([k, a, b]) => <tr key={k} className="border-t border-white/20"><th scope="row" className="py-2.5 pr-3 font-normal">{t(k)}</th>{[a, b].map((v, i) => <td key={i} className="py-2.5 text-center text-xl font-semibold tabular-nums">{typeof v === "string" ? v : mark(v)}</td>)}</tr>)}</tbody></table>
      </div>
    </section>
  );
}

/** The way to the page above, for the Today and Workouts pages. */
export function MamaLink({ s, now }: { s: State; now: string }) {
  const { t, lang } = useApp(), p = s.profile, week = p && motherWeek(p, now), stage = p && stageOf(p, now);
  return (
    <Link href={`/${lang}/mama`} className="card group flex items-center gap-4 p-3! sm:gap-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/media/moves/${p?.maternity === "postpartum" ? "Post_Bird_Dog" : "Mama_Side_Stretch"}.jpg`} alt="" className="h-24 w-28 shrink-0 rounded-2xl bg-blush object-cover sm:h-32 sm:w-52" />
      <span className="min-w-0 flex-1"><span className="display block text-xl wrap-anywhere group-hover:text-rose-deep sm:text-2xl">{week === null || !stage ? t("mother") : p!.maternity === "pregnant" ? t("mmWeek", { n: week }) : week ? t("mmWeekAfter", { n: week }) : t("mmFirstWeek")}</span>
        <span className="mt-1 block text-ink/80">{stage ? t(`mn_${stage.id === "csection" ? "p1" : stage.id}`) : t("mmDateHint")}</span></span>
      <span className="pr-2 text-rose"><Icon name="forward" /></span>
    </Link>
  );
}
