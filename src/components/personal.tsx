"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { cycleInfo } from "@/lib/cycle";
import { today } from "@/lib/dates";
import type { Key } from "@/lib/i18n";
import { DAILY_LIMIT, REQUEST_MAX, type PersonalCard, type PersonalError, type PersonalKind, type PersonalRequest } from "@/lib/personal-types";
import { useStore, type State } from "@/lib/store";
import { useApp } from "./context";
import { Cover } from "./media";
import { Choices, Icon, LockPanel, PageHead, Skeleton } from "./ui";
import { list } from "./workout-bits";

const IDEAS: Record<PersonalKind, Key[]> = { workout: ["pw1", "pw2", "pw3", "pw4"], meals: ["pm1", "pm2", "pm3", "pm4"] };
const ERRORS: Record<PersonalError, Key> = { signIn: "peSignIn", locked: "lockedText", invalid: "peInvalid", limit: "peLimit", off: "peOff", failed: "peFailed" };
/** An answer that is not ours (a proxy timeout, no network) means the plan may still be finished on the server. */
export const errorKey = async (res: Response): Promise<Key> => ERRORS[(await res.json().catch(() => null))?.error as PersonalError] ?? "peLost";

export function Personal() {
  const { t, lang, unlocked } = useApp();
  const s = useStore();
  const { data, isPending } = useSession();
  const gate = (text: Key, href: string, label: Key) => (
    <div className="card grid justify-items-start gap-4 p-6!"><p>{t(text)}</p><Link className="btn" href={`/${lang}/${href}`}>{t(label)}</Link></div>
  );
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead title={t("madeForYou")} text={t("madeText")} />
      {!unlocked ? <div className="grid gap-4"><div className="overflow-hidden rounded-[2rem] bg-card"><Cover name="home" className="h-52 sm:h-64" /><p className="p-6">{t("pGet")}</p></div><LockPanel t={t} lang={lang} /></div>
        : !s || isPending ? <Skeleton label={t("loading")} />
        : !data ? gate("pSignIn", "sign-in", "signIn")
        : !s.profile ? gate("pProfile", "onboarding", "start")
        : <Maker key={data.user.id} s={s} profile={s.profile} />}
    </div>
  );
}

function Maker({ s, profile: p }: { s: State; profile: NonNullable<State["profile"]> }) {
  const { t, lang } = useApp();
  const router = useRouter();
  const kind: PersonalKind = useSearchParams().get("kind") === "meals" ? "meals" : "workout";
  const [text, setText] = useState({ workout: "", meals: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Key | null>(null);
  const [mine, setMine] = useState<{ items: PersonalCard[]; left: number } | null>(null);
  const [listError, setListError] = useState<Key | null>(null);
  // The state is one render behind, so two quick sends could both pass it.
  const sending = useRef(false), here = useRef(false), box = useRef<HTMLTextAreaElement>(null), heading = useRef<HTMLHeadingElement>(null);
  const request = text[kind];

  const load = useCallback(() => fetch("/api/personal").then(async (res) => {
    if (!res.ok) throw new Error(`list ${res.status}`);
    const data = await res.json();
    setMine(data); setListError(null);
  }).catch((e) => { console.warn(e); setListError("pListFailed"); }), []);
  // Next keeps this page alive when she leaves it, so the effect runs again on every return.
  useEffect(() => { here.current = true; load(); return () => { here.current = false; }; }, [load]);

  async function make(e: React.FormEvent) {
    e.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setBusy(true); setError(null);
    const phase = p.maternity === "pregnant" ? null : cycleInfo(s.periodDays, p, today())?.phase ?? null;
    try {
      const res = await fetch("/api/personal", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind, lang, request: request.trim(), profile: p, phase } satisfies PersonalRequest) });
      if (res.ok) {
        const { id } = await res.json();
        setText((v) => ({ ...v, [kind]: "" }));
        // She may be on another page by now; the plan waits in the list.
        if (here.current) router.push(`/${lang}/personal/${id}`);
      } else setError(await errorKey(res));
    } catch (e) { console.warn(e); setError("peLost"); }
    sending.current = false;
    setBusy(false);
    load();
  }
  async function remove({ id, title }: PersonalCard) {
    if (!confirm(t("pDelete", { title }))) return;
    try {
      const res = await fetch(`/api/personal?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`delete ${res.status}`);
      setMine((m) => m && { ...m, items: m.items.filter((x) => x.id !== id) }); setListError(null);
      heading.current?.focus();
    } catch (e) { console.warn(e); setListError("pDeleteFailed"); }
  }

  const answers: [Key, string][] = [
    ["pGoal", t(p.goal)],
    ...(kind === "workout" ? [["level", t(p.level)], ["equipment", p.equipment.length ? list(p.equipment, t) : t("noEquipment")]] : [["pDiet", t(p.diet)], ["pAvoid", p.allergies.length ? list(p.allergies, t) : t("pNone")]]) as [Key, string][],
    ...(p.maternity === "none" ? [] : [["maternity", t(`m_${p.maternity}`)]]) as [Key, string][],
  ];
  return (
    <>
      <form className="card grid gap-5 p-5! sm:p-6!" onSubmit={make}>
        <fieldset disabled={busy} className="grid min-w-0 gap-5">
          <Choices label={t("pKind")} value={kind} onChange={(v) => { setError(null); window.history.replaceState(null, "", v === "meals" ? "?kind=meals" : location.pathname); }} options={[{ value: "workout", label: t("pWorkout") }, { value: "meals", label: t("meals") }]} />
          <div>
            <div className="flex items-baseline justify-between gap-3"><label className="label" htmlFor="ask">{t("pAsk")}</label><span id="ask-n" className="text-sm text-muted tabular-nums">{request.length} / {REQUEST_MAX}</span></div>
            <textarea id="ask" ref={box} className="input min-h-32" maxLength={REQUEST_MAX} aria-describedby="ask-n" value={request} onChange={(e) => setText({ ...text, [kind]: e.target.value })} />
            <div role="group" aria-label={t("pIdeas")} className="mt-3 flex flex-wrap gap-2">
              {IDEAS[kind].map((k) => <button key={k} type="button" className="chip" onClick={() => { setText({ ...text, [kind]: t(k) }); box.current?.focus(); }}>{t(k)}</button>)}
            </div>
          </div>
        </fieldset>
        <section className="rounded-2xl bg-sand px-4 py-3 text-sm" aria-labelledby="answers">
          <div className="flex flex-wrap items-center justify-between gap-x-4"><h2 id="answers" className="font-semibold">{t("profile")}</h2><Link href={`/${lang}/onboarding`} className="inline-flex min-h-11 items-center font-semibold text-rose-deep">{t("pEdit")}</Link></div>
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">{answers.map(([k, v]) => <div key={k}><dt className="text-ink/75">{t(k)}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
        </section>
        <p className="text-sm text-muted">{t("pPrivacy")} {t("pNotMedical")}</p>
        <div className="grid gap-3">
          <button className="btn sm:justify-self-start sm:px-8!" disabled={busy || request.trim().length < 3 || mine?.left === 0}>{t("pMake")}</button>
          {mine && <p className="text-sm text-muted">{t("pLeft", { n: mine.left, max: DAILY_LIMIT })}</p>}
          <p role="status" className={busy ? "flex items-center gap-3 rounded-2xl bg-sage px-4 py-3 text-sm" : ""}>{busy && <><span aria-hidden="true" className="size-2.5 shrink-0 animate-pulse rounded-full bg-sage-deep motion-reduce:animate-none" /><span>{t("pWaiting")}</span></>}</p>
          {error && <p role="alert" className="rounded-2xl bg-blush px-4 py-3 text-sm">{t(error, { n: DAILY_LIMIT })}{error === "peSignIn" && <> <Link className="font-semibold text-rose-deep underline" href={`/${lang}/sign-in`}>{t("signIn")}</Link></>}</p>}
        </div>
      </form>
      <section className="mt-9" aria-labelledby="mine">
        <h2 id="mine" ref={heading} tabIndex={-1} className="display mb-4 text-2xl">{t("pMine")}</h2>
        {listError && <div role="alert" className="card mb-4 flex flex-wrap items-center justify-between gap-3"><p>{t(listError)}</p><button className="btn-quiet" onClick={load}>{t("retry")}</button></div>}
        {!mine ? !listError && <div role="status" aria-label={t("loading")} className="h-24 animate-pulse rounded-3xl bg-line/70 motion-reduce:animate-none" />
          : !mine.items.length ? <p className="text-muted">{t("pEmpty")}</p>
          : <ul className="divide-y divide-line rounded-3xl bg-card px-5">{mine.items.map((c) => (
            <li key={c.id} className="flex items-center gap-2 py-3.5">
              <Link href={`/${lang}/personal/${c.id}`} className="group min-w-0 flex-1 wrap-anywhere"><span className="block font-semibold group-hover:text-rose-deep">{c.title}</span><span className="line-clamp-2 text-sm text-muted">{c.request}</span><span className="mt-0.5 block text-sm">{c.kind === "meals" ? `${t("meals")}, ${t("pDays", { n: c.days ?? 3 })}` : `${t("pWorkout")}, ${c.minutes} ${t("min")}`}</span></Link>
              <button className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-blush hover:text-ink" aria-label={`${t("remove")}: ${c.title}`} onClick={() => remove(c)}><Icon name="trash" size={20} /></button>
            </li>))}</ul>}
      </section>
    </>
  );
}
