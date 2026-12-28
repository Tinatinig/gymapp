"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { barred, CHALLENGES, findChallenge, logged, PREVIEW_DAYS, standing, ticked, type ActiveChallenge, type Challenge, type Task } from "@/lib/challenges";
import type { Key } from "@/lib/i18n";
import { FULL_LIMIT } from "@/lib/personal-types";
import { update, useStore, useToday, type State } from "@/lib/store";
import type { Workout } from "@/lib/types";
import { useApp } from "./context";
import { Cover, WorkoutPhoto } from "./media";
import { errorKey, ErrorNote } from "./personal";
import { NEXT_KEY } from "./premium";
import { Icon, Notice, PageHead, Skeleton } from "./ui";
import { Swell } from "./waves";

export function ChallengeCard({ c }: { c: Challenge }) {
  const { t, lang } = useApp();
  return (
    <Link href={`/${lang}/challenges/${c.id}`} className="group block">
      <span className="relative block overflow-hidden rounded-3xl"><Cover name={c.cover} className="aspect-3/2 transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none" />
        <span className="absolute bottom-3 left-3 rounded-full bg-plum/90 px-3 py-1 font-semibold text-white">{c.price ?? t("chFree")}</span></span>
      <span className="display mt-3 block text-xl group-hover:text-rose-deep">{c.title[lang]}</span>
      <span className="block">{c.text[lang]}</span>
    </Link>
  );
}

export function ChallengeList() {
  const { t } = useApp(), group = (paid: boolean) => CHALLENGES.filter((c) => !!c.price === paid);
  return <>
    <PageHead title={t("challenges")} text={t("chIntro")} />
    <h2 className="display mb-4 text-2xl sm:text-3xl">{t("chHard")}</h2>
    <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2">{group(true).map((c) => <li key={c.id}><ChallengeCard c={c} /></li>)}</ul>
    <h2 className="display mt-12 mb-4 text-2xl sm:text-3xl">{t("chEasy")}</h2>
    <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{group(false).map((c) => <li key={c.id}><ChallengeCard c={c} /></li>)}</ul>
  </>;
}

const change = (id: string, patch: (a: ActiveChallenge) => Partial<ActiveChallenge>) => update((s) => ({ challenges: s.challenges.map((a) => (a.id === id ? { ...a, ...patch(a) } : a)) }));
const taskKey = (task: Task) => `ck_${task}` as Key;

type Props = { c: Challenge; signedIn: boolean; open: boolean; asked: boolean; /** The workout of each day; only the first ones while it is locked. */ days: string[]; workouts: Workout[] };
export function ChallengeView(props: Props) {
  const s = useStore(), now = useToday(), { t } = useApp();
  return s ? <View {...props} s={s} now={now} /> : <Skeleton label={t("loading")} />;
}

function View({ c, signedIn, open, asked, days, workouts, s, now }: Props & { s: State; now: string }) {
  const { t, lang } = useApp();
  const active = open ? s.challenges.find((a) => a.id === c.id) : undefined, why = barred(c, s.profile), fits = !why;
  const begin = () => update((x) => ({ challenges: [...x.challenges.filter((a) => a.id !== c.id), { id: c.id, days: [], ticks: { date: now, done: [] } }] }));
  return (
    <div className="grid gap-10">
      <section className="relative isolate -mx-4 -mt-4 overflow-hidden bg-plum text-white sm:mx-0 sm:mt-0 sm:rounded-[2rem]">
        <div className="absolute inset-x-0 bottom-0 -z-10 text-rose-panel"><Swell /><div className="h-4 bg-current" /></div>
        <div className="grid items-center gap-x-10 gap-y-6 px-5 pt-3 pb-12 sm:p-10 sm:pb-14 md:grid-cols-[1.3fr_1fr]">
          <div className="grid justify-items-start gap-4">
            <Link href={`/${lang}/challenges`} className="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm text-white/85 hover:text-white"><Icon name="back" size={18} />{t("challenges")}</Link>
            <h1 className="display text-4xl wrap-anywhere sm:text-5xl">{c.title[lang]}</h1>
            <p className="max-w-xl text-lg text-white/90">{c.text[lang]}</p>
            {active ? null : open ? fits && <button type="button" className="btn min-h-14! bg-white! px-8! text-lg text-[#250b30]!" onClick={begin}>{t("chStart")}</button>
              : <><p className="flex items-baseline gap-2"><span className="display text-4xl tabular-nums sm:text-5xl">{c.price}</span><span className="text-white/85">{t("chOnce")}</span></p>{fits && <Ask {...{ c, signedIn, asked }} />}</>}
          </div>
          <Cover name={c.cover} className="h-72 rounded-3xl max-md:hidden" />
        </div>
      </section>
      {why && <div className="grid justify-items-start gap-4"><Notice>{t(why)}</Notice><Link href={`/${lang}/workouts#goals`} className="btn-quiet">{t("myPrograms")}</Link></div>}
      {active && <Day {...{ c, a: active, s, now, begin }} workout={workouts.find((w) => w._id === days[standing(active, c.days, now).day - 1])} />}
      {!active && <section aria-labelledby="every" className="card p-6! sm:p-8!"><h2 id="every" className="display text-2xl">{t("chEvery")}</h2>
        <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">{c.tasks.map((k) => <li key={k} className="flex gap-3"><span className="text-sage-deep"><Icon name="check" /></span>{t(taskKey(k))}</li>)}</ul>
        <p className="mt-5 text-muted">{t(days.length ? "chRulesRest" : "chRules")}{c.dumbbells && ` ${t("chBells")}`}</p></section>}
      {days.length > 0 && <section aria-labelledby="days"><h2 id="days" className="display mb-4 text-2xl sm:text-3xl">{t(open ? "chDays" : "chFirst", { n: PREVIEW_DAYS })}</h2>
        <ol className="card divide-y divide-line py-2!">{days.slice(0, open ? 7 : undefined).map((_, i) => {
          // Once she is on her way, the list shows the days ahead.
          const at = i + (active ? Math.min(Math.max(0, standing(active, c.days, now).day - 1), days.length - Math.min(7, days.length)) : 0), w = workouts.find((x) => x._id === days[at]);
          return <li key={at} className="flex min-h-18 items-center gap-3 py-2.5 sm:gap-4"><span className="w-16 shrink-0 text-sm font-semibold text-muted sm:w-20">{t("day", { n: at + 1 })}</span>
            {w ? <><WorkoutPhoto w={w} className="h-12 w-16! shrink-0 rounded-xl sm:h-14 sm:w-20!" /><span className="min-w-0"><span className="block font-semibold wrap-anywhere">{w.title[lang]}</span><span className="text-sm text-muted">{w.minutes} {t("min")}{at % 7 === 6 && `, ${t("chRecover")}`}</span></span></> : <span className="text-muted">{t("restDay")}</span>}</li>;
        })}</ol>
        {!open && <p className="mt-4 flex items-center gap-2 text-muted"><Icon name="lock" size={20} />{t("chMore", { n: c.days - days.length })}</p>}</section>}
      <p className="text-sm text-muted">{t(c.price ? "chSafe" : "safety")}</p>
    </div>
  );
}

/** Asks the administrator to open it. Nothing is charged here. */
function Ask({ c, signedIn, asked }: Pick<Props, "c" | "signedIn" | "asked">) {
  const { t, lang } = useApp();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "sent">(asked ? "sent" : "idle");
  const [error, setError] = useState<Key | null>(null);
  async function ask() {
    setState("busy"); setError(null);
    let failed: Key | null = null;
    try {
      const res = await fetch("/api/challenges", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: c.id }) });
      if (!res.ok) failed = await errorKey(res, "peFailed");
    } catch (e) { console.warn(e); failed = "peLost"; }
    setError(failed); setState(failed ? "idle" : "sent");
    if (!failed) router.refresh();
  }
  if (!signedIn) return <><p>{t("chAccount")}</p><div className="flex flex-wrap gap-3" onClick={() => { try { sessionStorage.setItem(NEXT_KEY, `challenges/${c.id}`); } catch { /* private mode: she returns to the main page */ } }}>
    <Link className="btn min-h-14! bg-white! px-7! text-lg text-[#250b30]!" href={`/${lang}/sign-up`}>{t("signUp")}</Link><Link className="btn min-h-14! border border-white/50 bg-transparent! px-7! text-white!" href={`/${lang}/sign-in`}>{t("signIn")}</Link></div></>;
  if (state === "sent") return <p role="status" className="max-w-xl"><span className="flex items-center gap-2 text-lg font-semibold"><Icon name="check" />{t("prAsked")}</span>{t("chAskedText")}</p>;
  return <><button type="button" className="btn min-h-14! bg-white! px-8! text-lg text-[#250b30]!" disabled={state === "busy"} onClick={ask}>{t("chAsk")}</button><p className="max-w-xl text-sm">{t("chAskText")}</p>
    {error && <div className="w-full text-ink"><ErrorNote error={error} max={FULL_LIMIT} /></div>}</>;
}

/** Today's tasks, and every day of the challenge as a dot. */
function Day({ c, a, s, now, begin, workout }: { c: Challenge; a: ActiveChallenge; s: State; now: string; begin: () => void; workout?: Workout }) {
  const { t, lang } = useApp();
  const { done, doneToday, finished, day } = standing(a, c.days, now), auto = (k: Task) => logged(k, s, now, workout?._id);
  const left = c.tasks.filter((k) => !auto(k) && !ticked(a, k, now)).length;
  const toggle = (k: Task) => change(c.id, (x) => { const had = x.ticks.date === now ? x.ticks.done : []; return { ticks: { date: now, done: had.includes(k) ? had.filter((d) => d !== k) : [...had, k] } }; });
  return (
    <section aria-labelledby="now" className="grid items-start gap-5 md:grid-cols-[1.35fr_1fr]">
      <div className="card p-5! sm:p-7!">
        <h2 id="now" className="display text-2xl sm:text-3xl">{finished ? t("chWon") : t("chDayOf", { n: day, total: c.days })}</h2>
        {finished ? <><p className="mt-2 text-lg">{t("chWonText", { n: c.days })}</p><button type="button" className="btn mt-5" onClick={begin}>{t("chAgain")}</button></>
          : doneToday ? <><p className="mt-2 text-lg">{t("chSeeYou")}</p><button type="button" className="btn-quiet mt-5" onClick={() => change(c.id, (x) => ({ days: x.days.filter((d) => d !== now) }))}>{t("chUndo")}</button></>
          : <>
            <ul className="mt-4 divide-y divide-line border-y border-line">{c.tasks.map((k) => { const own = auto(k); return (
              <li key={k} className="flex items-center gap-3"><label className="flex min-h-16 flex-1 items-center gap-4 py-2"><input type="checkbox" className="size-6 shrink-0 accent-rose" checked={own || ticked(a, k, now)} disabled={own} onChange={() => toggle(k)} /><span><span className="block font-semibold">{t(taskKey(k))}</span>{k === "workout" && workout && <span className="block text-sm text-muted">{workout.title[lang]}, {workout.minutes} {t("min")}</span>}</span></label>
                {k === "workout" && workout && !own && <Link href={`/${lang}/workouts/${workout._id}`} className="btn-quiet shrink-0">{t("startTimer")}</Link>}</li>); })}</ul>
            <button type="button" className="btn mt-5 min-h-13! w-full px-8! sm:w-auto" disabled={left > 0} onClick={() => change(c.id, (x) => ({ days: [...new Set([...x.days, now])].sort() }))}>{t("chFinish", { n: day })}</button>
            <p role="status" className="mt-3 text-sm text-muted">{left ? t("chLeft", { n: left }) : t("chAll")}</p>
          </>}
      </div>
      <div className="card p-5! sm:p-7!">
        <p className="font-semibold">{t("chDone", { n: done, total: c.days })}</p>
        <ol aria-hidden="true" className="mt-4 grid grid-cols-7 gap-1.5 sm:max-md:grid-cols-14">{Array.from({ length: c.days }, (_, i) => <li key={i} className={`grid aspect-square place-items-center rounded-full text-xs font-semibold tabular-nums ${i < done ? "bg-rose text-on" : i === day - 1 && !doneToday ? "border-2 border-rose text-rose-deep" : "bg-line/60 text-muted"}`}>{i + 1}</li>)}</ol>
        {!finished && <button type="button" className="mt-4 min-h-11 text-sm font-semibold text-rose" onClick={() => { if (confirm(t("chStopSure"))) update((x) => ({ challenges: x.challenges.filter((b) => b.id !== c.id) })); }}>{t("chStop")}</button>}
      </div>
    </section>
  );
}

/** Her running challenges with what is left today, for the main page and Progress. */
export const running = (s: State) => s.challenges.flatMap((a) => { const c = findChallenge(a.id); return c ? [{ a, c }] : []; });
export function ChallengeToday({ s, now }: { s: State; now: string }) {
  const { t, lang } = useApp();
  return running(s).map(({ a, c }) => { const { doneToday, finished, day, done } = standing(a, c.days, now); return finished ? null : (
    <Link key={c.id} href={`/${lang}/challenges/${c.id}`} className="flex min-h-24 grow items-center gap-4 py-4 hover:text-rose-deep">
      <span className="min-w-0 flex-1"><span className="block text-lg font-semibold">{c.title[lang]}</span><span className="block text-sm text-muted">{t("chDayOf", { n: day, total: c.days })}. {t(doneToday ? "chSeeYou" : "chOpenTasks")}</span><Bar of={done / c.days} /></span><span className="text-rose"><Icon name="forward" /></span></Link>); });
}
export const Bar = ({ of }: { of: number }) => <span aria-hidden="true" className="mt-2 block h-2 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-rose" style={{ width: `${Math.min(1, of) * 100}%` }} /></span>;
