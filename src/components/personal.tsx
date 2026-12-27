"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { cycleInfo } from "@/lib/cycle";
import { today } from "@/lib/dates";
import type { Key } from "@/lib/i18n";
import { minutesFor, suggest } from "@/lib/personal";
import { AREAS, DAILY_LIMIT, EFFORTS, MINUTES, PLACES, PLAN_DAYS, STYLES, type Choice, type MealChoices, type PersonalCard, type PersonalError, type PersonalKind, type PersonalRequest, type WorkoutChoices } from "@/lib/personal-types";
import { calories, programGoal, programsFor, type Profile } from "@/lib/plan";
import { useStore, type State } from "@/lib/store";
import { ALLERGENS, type Program, type Workout } from "@/lib/types";
import { useApp } from "./context";
import { Cover, Food } from "./media";
import { Choices, Icon, LockPanel, PageHead, Skeleton } from "./ui";
import { list, ProgramCard } from "./workout-bits";

const ERRORS: Record<Exclude<PersonalError, "few">, Key> = { signIn: "peSignIn", locked: "lockedText", invalid: "peInvalid", limit: "peLimit", failed: "peFailed" };
/** `few` is the text for "nothing fits". An answer that is not ours means a proxy or the network failed. */
export async function errorKey(res: Response, few: Key): Promise<Key> {
  const error: PersonalError | undefined = (await res.json().catch(() => null))?.error;
  return error === "few" ? few : (error && ERRORS[error]) ?? "peLost";
}
export function ErrorNote({ error, max }: { error: Key; max: number }) {
  const { t, lang } = useApp();
  return <p role="alert" className="rounded-2xl bg-blush px-4 py-3 text-sm">{t(error, { n: max })}{error === "peSignIn" && <> <Link className="font-semibold text-rose-deep underline" href={`/${lang}/sign-in`}>{t("signIn")}</Link></>}</p>;
}

/** Makes a plan and opens it. `note` says that it is on its way, or what went wrong. */
function useMake() {
  const { t, lang } = useApp();
  const router = useRouter();
  const [busy, setBusy] = useState<PersonalKind | null>(null);
  const [error, setError] = useState<Key | null>(null);
  // The state is one render behind, so two quick taps could both pass it.
  const sending = useRef(false);
  async function make(choice: Choice, profile: Profile) {
    if (sending.current) return;
    sending.current = true;
    setBusy(choice.kind); setError(null);
    const here = window.location.pathname;
    try {
      const res = await fetch("/api/personal", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...choice, profile } satisfies PersonalRequest) });
      if (res.ok) {
        const { id } = await res.json();
        // She may be on another page by now; the plan waits in the list.
        if (window.location.pathname === here) router.push(`/${lang}/personal/${id}`);
      } else setError(await errorKey(res, choice.kind === "meals" ? "peFew" : "peFewWorkout"));
    } catch (e) { console.warn(e); setError("peLost"); }
    sending.current = false;
    setBusy(null);
  }
  const note = <>
    <p role="status" className={busy ? "flex items-center gap-3 rounded-2xl bg-sage px-4 py-3 text-sm" : ""}>{busy && <><span aria-hidden="true" className="size-2.5 shrink-0 animate-pulse rounded-full bg-sage-deep motion-reduce:animate-none" /><span>{t(busy === "meals" ? "pMealsSoon" : "pWorkoutSoon")}</span></>}</p>
    {error && <ErrorNote error={error} max={DAILY_LIMIT} />}
  </>;
  return { make, busy, note, clear: () => setError(null) };
}

/** On a finished plan: the same choices, a new result. */
export function MakeAnother({ made }: { made: Choice }) {
  const { t, unlocked } = useApp();
  const profile = useStore()?.profile;
  const { make, busy, note } = useMake();
  if (!unlocked || !profile) return null;
  return <div className="grid gap-3"><button type="button" className="btn-quiet justify-self-start" disabled={!!busy} onClick={() => make(made, profile)}><Icon name="swap" size={18} />{t("pAnother")}</button>{note}</div>;
}

const KINDS = [["meals", "pMealPlan", "pMealsGet"], ["workout", "pWorkout", "pWorkoutGet"]] as const;
const Picture = ({ kind, className }: { kind: PersonalKind; className: string }) => (kind === "meals" ? <Food eager id="salmon-vegetables" className={className} /> : <Cover name="home" className={className} />);

const onPeriod = (s: State, p: Profile) => p.maternity === "none" && cycleInfo(s.periodDays, p, today())?.phase === "menstrual";

/** What suits her answers: a program, and a personal workout and meal plan. Without `make` the last two are locked. */
function Suggested({ s, p, programs, workouts, make, busy }: { s: State; p: Profile; programs: Program[]; workouts: Workout[]; make?: (c: Choice) => void; busy?: boolean }) {
  const { t, lang, unlocked } = useApp();
  const { workout, meals } = suggest(p, onPeriod(s, p)), kcal = calories(p);
  const program = programsFor(p, programs, workouts, unlocked)[0];
  const tags: Record<PersonalKind, string[]> = {
    workout: [...(p.maternity === "none" ? [t(`pa_${workout.area}`)] : [t(`m_${p.maternity}`)]), `${workout.minutes} ${t("min")}`, t(p.level), t(`pl_${workout.place}`), ...(workout.effort === "gentle" ? [t("pi_gentle")] : [])],
    meals: [t("pDays", { n: meals.days }), ...(kcal ? [t("perDay", { n: kcal })] : []), ...(meals.style === "any" ? [] : [t(`ps_${meals.style}`)]), ...(p.diet === "any" ? [] : [t(p.diet)]), ...(p.allergies.length ? [t("without", { list: list(p.allergies, t).toLowerCase() })] : [])],
  };
  return (
    <section aria-labelledby="suggested" className="mb-8">
      <h2 id="suggested" className="display text-2xl">{t("forGoal", { goal: t(programGoal(p)) })}</h2>
      <p className="mt-1 text-muted">{t("sugText")} <Link href={`/${lang}/onboarding`} className="font-semibold text-rose-deep underline">{t("pEdit")}</Link></p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {([["workout", "sugWorkout", workout], ["meals", "sugMeals", meals]] as const).map(([kind, title, choices]) => (
          <section key={kind} className="flex flex-col overflow-hidden rounded-[2rem] bg-card">
            <div className="relative"><Picture kind={kind} className="h-44 w-full" />{!make && <span className="absolute top-3 right-3 flex items-center gap-1 day rounded-full bg-white px-2.5 py-1 text-sm"><Icon name="lock" size={16} />{t("premium")}</span>}</div>
            <div className="flex flex-1 flex-col items-start gap-4 p-5"><h3 className="display text-xl">{t(title)}</h3>
              <ul className="flex flex-wrap gap-1.5">{tags[kind].map((o) => <li key={o} className="tag">{o}</li>)}</ul>
              {make && <button type="button" className="btn mt-auto" disabled={busy} onClick={() => make({ kind, choices } as Choice)}>{t("sugMake")}</button>}</div>
          </section>))}
      </div>
      {!make && <div className="mt-5"><LockPanel t={t} lang={lang} /></div>}
      {program && <div className="mt-8"><h2 className="display mb-3 text-2xl">{t("yourProgram")}</h2><div className="max-w-md"><ProgramCard p={program} first={workouts.find((w) => w._id === program.week[0])} locked={program.premium && !unlocked} lang={lang} t={t} /></div></div>}
    </section>
  );
}

/** What both generators offer, for women without Premium. */
function Preview() {
  const { t, lang } = useApp();
  const offers: Record<PersonalKind, string[]> = {
    meals: [...PLAN_DAYS.map((n) => t("pDays", { n })), t("ps_quick"), t("ps_protein"), t("changeDish")],
    workout: [...AREAS.map((a) => t(`pa_${a}`)), ...MINUTES.map((n) => `${n} ${t("min")}`), t("pl_gym")],
  };
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {KINDS.map(([kind, title, text]) => (
          <section key={kind} className="overflow-hidden rounded-[2rem] bg-card">
            <div className="relative"><Picture kind={kind} className="h-48 w-full" /><span className="absolute top-3 right-3 flex items-center gap-1 day rounded-full bg-white px-2.5 py-1 text-sm"><Icon name="lock" size={16} />{t("premium")}</span></div>
            <div className="p-5"><h2 className="display text-2xl">{t(title)}</h2><p className="mt-1">{t(text)}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">{offers[kind].map((o) => <li key={o} className="tag">{o}</li>)}</ul></div>
          </section>))}
      </div>
      <LockPanel t={t} lang={lang} />
    </div>
  );
}

export function Personal({ workouts, programs }: { workouts: Workout[]; programs: Program[] }) {
  const { t, lang, unlocked } = useApp();
  const s = useStore();
  const { data, isPending } = useSession();
  const gate = (text: Key, href: string, label: Key) => (
    <div className="card grid justify-items-start gap-4 p-6!"><p>{t(text)}</p><Link className="btn" href={`/${lang}/${href}`}>{t(label)}</Link></div>
  );
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title={t("madeForYou")} text={t(unlocked ? "madeText" : "pSoon")} />
      {!s || (unlocked && isPending) ? <Skeleton label={t("loading")} />
        : !unlocked ? s.profile ? <Suggested s={s} p={s.profile} {...{ programs, workouts }} /> : <Preview />
        : !data ? gate("pSignIn", "sign-in", "signIn")
        : !s.profile ? gate("pProfile", "onboarding", "start")
        : <Maker key={data.user.id} s={s} profile={s.profile} {...{ programs, workouts }} />}
    </div>
  );
}

function Maker({ s, profile: p, programs, workouts }: { s: State; profile: Profile; programs: Program[]; workouts: Workout[] }) {
  const { t, lang } = useApp();
  const kind: PersonalKind = useSearchParams().get("kind") === "meals" ? "meals" : "workout";
  const gear = p.equipment.filter((e) => e !== "mat" && e !== "chair"), around = p.maternity !== "none";
  const period = onPeriod(s, p), first = suggest(p, period);
  const [w, setW] = useState<WorkoutChoices>(first.workout);
  const [m, setM] = useState<MealChoices>(first.meals);
  const { make, busy, note, clear } = useMake();
  const [mine, setMine] = useState<{ items: PersonalCard[]; left: number } | null>(null);
  const [listError, setListError] = useState<Key | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const load = useCallback(() => fetch("/api/personal").then(async (res) => {
    if (!res.ok) throw new Error(`list ${res.status}`);
    const data = await res.json();
    setMine(data); setListError(null);
  }).catch((e) => { console.warn(e); setListError("pListFailed"); }), []);
  // Next keeps this page alive when she leaves it, so the effect runs again on every return.
  useEffect(() => { load(); }, [load]);

  async function remove({ id, title }: PersonalCard) {
    if (!confirm(t("pDelete", { title: title[lang] }))) return;
    try {
      const res = await fetch(`/api/personal?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`delete ${res.status}`);
      setMine((m) => m && { ...m, items: m.items.filter((x) => x.id !== id) }); setListError(null);
      heading.current?.focus();
    } catch (e) { console.warn(e); setListError("pDeleteFailed"); }
  }

  // Foods her profile already leaves out are not offered again.
  const foods = ALLERGENS.filter((a) => !p.allergies.includes(a) && !(p.diet !== "any" && a === "fish") && !(p.diet === "vegan" && (a === "dairy" || a === "eggs")));
  const answers: [Key, string][] = [
    ["pGoal", t(p.goal)],
    ...(kind === "workout" ? [["level", t(p.level)]] : [["pDiet", t(p.diet)], ["pAvoid", p.allergies.length ? list(p.allergies, t) : t("pNone")]]) as [Key, string][],
    ...(around ? [["maternity", t(`m_${p.maternity}`)]] : []) as [Key, string][],
  ];
  return (
    <>
      <Suggested {...{ s, p, programs, workouts }} busy={!!busy || mine?.left === 0} make={async (c) => { await make(c, p); load(); }} />
      <div className="-mt-4 mb-8">{note}</div>
      <h2 className="display mb-4 text-2xl">{t("ownChoices")}</h2>
      <form className="card grid gap-6 p-5! sm:p-6!" onSubmit={async (e) => { e.preventDefault(); await make(kind === "meals" ? { kind, choices: m } : { kind, choices: w }, p); load(); }}>
        <fieldset disabled={!!busy} className="grid min-w-0 gap-6">
          <div role="group" aria-label={t("pKind")} className="grid grid-cols-2 gap-3">
            {KINDS.map(([k, title]) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => { clear(); window.history.replaceState(null, "", k === "meals" ? "?kind=meals" : location.pathname); }} className="group rounded-2xl text-left aria-pressed:text-rose-deep">
                <span className="block overflow-hidden rounded-2xl outline-offset-3 group-aria-pressed:outline-3 group-aria-pressed:outline-rose"><Picture kind={k} className="h-28 w-full sm:h-40" /></span>
                <span className="mt-2.5 flex items-center gap-1 text-lg leading-snug font-semibold">{t(title)}{kind === k && <Icon name="check" size={18} />}</span>
              </button>))}
          </div>
          {kind === "meals" ? <>
            <Choices label={t("days")} value={m.days} onChange={(days) => setM({ ...m, days })} options={PLAN_DAYS.map((value) => ({ value, label: t("pDays", { n: value }) }))} />
            <Choices label={t("pStyle")} value={m.style} onChange={(style) => setM({ ...m, style })} options={STYLES.map((value) => ({ value, label: t(`ps_${value}`) }))} />
            {foods.length > 0 && <Choices multi label={`${t("pAvoidMore")} (${t("optional")})`} value={m.avoid} onChange={(avoid) => setM({ ...m, avoid })} options={foods.map((value) => ({ value, label: t(value as "dairy") }))} />}
          </> : around ? <p className="rounded-2xl bg-blush/60 px-4 py-3 text-sm">{t("pStageNote")}</p> : <>
            <Choices label={t("pArea")} value={w.area} onChange={(area) => setW({ ...w, area })} options={AREAS.map((value) => ({ value, label: t(`pa_${value}`) }))} />
            <Choices label={t("length")} value={w.minutes} onChange={(minutes) => setW({ ...w, minutes })} options={minutesFor(p).map((value) => ({ value, label: `${value} ${t("min")}` }))} />
            <Choices label={t("pPlace")} value={w.place} onChange={(place) => setW({ ...w, place })} options={PLACES.filter((x) => x !== "own" || gear.length).map((value) => ({ value, label: value === "own" ? `${t("pl_own")}: ${list(gear, t).toLowerCase()}` : t(`pl_${value}`) }))} />
            <div><Choices label={t("pEffort")} value={w.effort} onChange={(effort) => setW({ ...w, effort })} options={EFFORTS.map((value) => ({ value, label: t(`pi_${value}`) }))} />
              {period && <p className="mt-2 text-sm text-muted">{t("pPhaseNote")}</p>}</div>
          </>}
        </fieldset>
        <section className="rounded-2xl bg-sand px-4 py-3 text-sm" aria-labelledby="answers">
          <div className="flex flex-wrap items-center justify-between gap-x-4"><h2 id="answers" className="font-semibold">{t("profile")}</h2><Link href={`/${lang}/onboarding`} className="inline-flex min-h-11 items-center font-semibold text-rose-deep">{t("pEdit")}</Link></div>
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">{answers.map(([k, v]) => <div key={k}><dt className="text-ink/75">{t(k)}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
        </section>
        <div className="grid gap-3">
          <button className="btn min-h-13! sm:justify-self-start sm:px-8!" disabled={!!busy || mine?.left === 0}>{t("pMake")}</button>
          <p className="text-sm text-muted">{mine && `${t("pLeft", { n: mine.left, max: DAILY_LIMIT })} `}{t("pNotMedical")}</p>
        </div>
      </form>
      <section className="mt-9" aria-labelledby="mine">
        <h2 id="mine" ref={heading} tabIndex={-1} className="display mb-4 text-2xl">{t("pMine")}</h2>
        {listError && <div role="alert" className="card mb-4 flex flex-wrap items-center justify-between gap-3"><p>{t(listError)}</p><button className="btn-quiet" onClick={load}>{t("retry")}</button></div>}
        {!mine ? !listError && <div role="status" aria-label={t("loading")} className="h-24 animate-pulse rounded-3xl bg-line/70 motion-reduce:animate-none" />
          : !mine.items.length ? <p className="text-muted">{t("pEmpty")}</p>
          : <ul className="divide-y divide-line rounded-3xl bg-card px-5">{mine.items.map((c) => (
            <li key={c.id} className="flex items-center gap-2 py-3.5">
              <Link href={`/${lang}/personal/${c.id}`} className="group min-w-0 flex-1 wrap-anywhere"><span className="block font-semibold group-hover:text-rose-deep">{c.title[lang]}</span><span className="line-clamp-2 text-sm text-muted">{c.summary[lang]}</span><span className="mt-0.5 block text-sm">{c.kind === "meals" ? `${t("pMealPlan")}, ${t("pDays", { n: c.days ?? 3 })}` : `${t("pWorkout")}, ${c.minutes} ${t("min")}`}</span></Link>
              <button className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-blush hover:text-ink" aria-label={`${t("remove")}: ${c.title[lang]}`} onClick={() => remove(c)}><Icon name="trash" size={20} /></button>
            </li>))}</ul>}
      </section>
    </>
  );
}
