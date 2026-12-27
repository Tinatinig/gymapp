"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useSession } from "@/lib/auth-client";
import type { Key } from "@/lib/i18n";
import { SWAP_LIMIT, type SwapOption, type SwapRequest } from "@/lib/personal-types";
import { useStore } from "@/lib/store";
import { photoOf } from "@/lib/media";
import { useApp } from "./context";
import { tens } from "./dish";
import { Food } from "./media";
import { errorKey, ErrorNote } from "./personal";
import { Sheet } from "./sheet";
import { Icon, Skeleton } from "./ui";

export type SwapFrom = Pick<SwapRequest, "source" | "id">;

/** autoFocus does nothing on a link. */
const focusOn = (el: HTMLElement | null) => el?.focus();

const FIRST = 6;
/** Shows dishes that fit this place in her plan. She picks one and it replaces the old dish. */
export function DishSwap({ from, day, meal, dish, onBusy }: { from: SwapFrom; day: number; meal: SwapRequest["meal"]; dish: string; onBusy: (busy: boolean) => void }) {
  const { t, lang, unlocked } = useApp();
  const router = useRouter();
  const profile = useStore()?.profile;
  const session = useSession();
  const [open, setOpen] = useState(false);
  // Once she has opened the note, closing it puts the focus back on the button.
  const [used, setUsed] = useState(false);
  const [busy, setBusy] = useState(false);
  // null: closed. "wait": the dishes are on their way.
  const [options, setOptions] = useState<SwapOption[] | "wait" | null>(null);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<Key | null>(null);
  // The state is one render behind, so two quick taps could both pass it.
  const sending = useRef(false);
  const row = "mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-rose";
  if (!unlocked) return <Link href={`/${lang}/premium`} className={row}><Icon name="lock" size={18} />{t("changeDish")}, {t("premium")}</Link>;
  const next = !session.data && !session.isPending && !session.error ? (["swapSignIn", "sign-in", "signIn"] as const) : !profile ? (["pProfile", "onboarding", "start"] as const) : null;
  if (open && next) return (
    <div className="grid gap-3">
      <p className="text-sm">{t(next[0])}</p>
      <div className="flex flex-wrap gap-2"><Link ref={focusOn} className="btn" href={`/${lang}/${next[1]}`}>{t(next[2])}</Link><button type="button" className="btn-quiet" onClick={() => setOpen(false)}>{t("cancel")}</button></div>
    </div>
  );

  const ask = (dish?: string) => fetch("/api/personal", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...from, day, meal, profile: profile!, dish } satisfies SwapRequest) });
  async function choose() {
    if (next) { setUsed(true); return setOpen(true); }
    if (!profile || busy) return;
    setOptions("wait"); setMore(false); setError(null);
    try {
      const res = await ask(), found: SwapOption[] | null = res.ok ? (await res.json()).options : null;
      // She may have closed the sheet by now.
      if (found) setOptions((o) => o && found); else { setError(await errorKey(res, "swapFew")); setOptions(null); }
    } catch (e) { console.warn(e); setError("peLost"); setOptions(null); }
  }
  async function send(pick: string) {
    if (sending.current) return;
    setOptions(null);
    sending.current = true;
    setBusy(true); onBusy(true); setError(null);
    const here = window.location.pathname;
    try {
      const res = await ask(pick);
      if (res.ok) {
        const { id } = await res.json();
        // A changed library plan becomes her own copy.
        if (window.location.pathname !== here) { /* She has moved on; the plan waits in Made for you. */ }
        else if (from.source === "library") router.push(`/${lang}/personal/${id}?day=${day + 1}`); else router.refresh();
      } else setError(await errorKey(res, "swapFew"));
    } catch (e) { console.warn(e); setError("peLost"); }
    sending.current = false;
    setBusy(false); onBusy(false);
  }
  return (
    <div>
      {/* Not `disabled`, which would take the focus away. */}
      <button type="button" autoFocus={used} aria-disabled={busy} className={`${row} aria-disabled:opacity-60`} aria-label={`${t("changeDish")}: ${dish}`} aria-haspopup="dialog" onClick={choose}><Icon name="swap" size={18} />{t("changeDish")}</button>
      <p role="status" className="text-sm">{busy && t("swapWaiting")}</p>
      {error && <ErrorNote error={error} max={SWAP_LIMIT} />}
      {options && (
        <Sheet labelledBy="swap-h" onClose={() => setOptions(null)}>
          <div className="px-5 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <h2 id="swap-h" className="display pr-14 text-2xl">{t("swapTitle")}</h2>
            <p className="mt-1 pr-14 text-sm text-muted">{t("swapText")}</p>
            {options === "wait" ? <div className="mt-5"><Skeleton label={t("loading")} /></div> : <>
              <ul className="mt-4 divide-y divide-line">{(more ? options : options.slice(0, FIRST)).map((o) => (
                <li key={o.id}><button type="button" onClick={() => send(o.id)} className="group grid w-full grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-4 py-3 text-left wrap-anywhere">
                  <Food id={photoOf({ _id: o.id, photo: o.photo }, meal)} className="aspect-4/3 w-full rounded-xl" />
                  <span><span className="block leading-snug font-semibold group-hover:text-rose-deep">{o.title[lang]}</span><span className="block text-sm text-muted">{tens(o.kcal)} {t("kcal")}, {t("protein").toLowerCase()} {o.protein} {lang === "ka" ? "გ" : "g"}, {o.minutes} {t("min")}</span></span>
                </button></li>))}</ul>
              {!more && options.length > FIRST && <button type="button" className="btn-quiet mt-3 w-full" onClick={() => setMore(true)}>{t("swapMore")}</button>}
            </>}
          </div>
        </Sheet>)}
    </div>
  );
}
