"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useSession } from "@/lib/auth-client";
import type { Key } from "@/lib/i18n";
import { SWAP_LIMIT, WISH_MAX, type SwapRequest } from "@/lib/personal-types";
import { useStore } from "@/lib/store";
import { useApp } from "./context";
import { errorKey } from "./personal";
import { Icon } from "./ui";

export type SwapFrom = Pick<SwapRequest, "source" | "id">;

/** autoFocus does nothing on a link. */
const focusOn = (el: HTMLElement | null) => el?.focus();

/** Asks for another dish in this place, with calories that fit her day. */
export function DishSwap({ from, day, meal, dish, onBusy }: { from: SwapFrom; day: number; meal: SwapRequest["meal"]; dish: string; onBusy: (busy: boolean) => void }) {
  const { t, lang, unlocked } = useApp();
  const router = useRouter();
  const profile = useStore()?.profile;
  const session = useSession();
  const [open, setOpen] = useState(false);
  // Once she has opened the form, closing it puts the focus back on the button.
  const [used, setUsed] = useState(false);
  const [wish, setWish] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Key | null>(null);
  // The state is one render behind, so two quick sends could both pass it.
  const sending = useRef(false);
  const row = "mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-rose";
  if (!unlocked) return <Link href={`/${lang}/premium`} className={row}><Icon name="lock" size={18} />{t("changeDish")}, {t("premium")}</Link>;
  if (!open) return <button type="button" autoFocus={used} className={row} aria-label={`${t("changeDish")}: ${dish}`} onClick={() => { setUsed(true); setOpen(true); }}><Icon name="swap" size={18} />{t("changeDish")}</button>;
  const next = !session.data && !session.isPending && !session.error ? (["swapSignIn", "sign-in", "signIn"] as const) : !profile ? (["pProfile", "onboarding", "start"] as const) : null;
  if (next) return (
    <div className="grid gap-3">
      <p className="text-sm">{t(next[0])}</p>
      <div className="flex flex-wrap gap-2"><Link ref={focusOn} className="btn" href={`/${lang}/${next[1]}`}>{t(next[2])}</Link><button type="button" className="btn-quiet" onClick={() => setOpen(false)}>{t("cancel")}</button></div>
    </div>
  );

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (sending.current || !profile) return;
    sending.current = true;
    setBusy(true); onBusy(true); setError(null);
    const here = window.location.pathname;
    try {
      const res = await fetch("/api/personal", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...from, day, meal, wish: wish.trim(), lang, profile } satisfies SwapRequest) });
      if (res.ok) {
        const { id } = await res.json();
        setOpen(false); setWish("");
        // A changed library plan becomes her own copy.
        if (window.location.pathname !== here) { /* She has moved on; the plan waits in Made for you. */ }
        else if (from.source === "library") router.push(`/${lang}/personal/${id}?day=${day + 1}`); else router.refresh();
      } else setError(await errorKey(res));
    } catch (e) { console.warn(e); setError("peLost"); }
    sending.current = false;
    setBusy(false); onBusy(false);
  }
  return (
    <form onSubmit={send} className="mt-4 grid gap-3 border-t border-line pt-4">
      <label><span className="label">{t("swapWish")} <span className="font-normal text-muted">({t("optional")})</span></span><input autoFocus className="input" maxLength={WISH_MAX} disabled={busy} value={wish} onChange={(e) => setWish(e.target.value)} /></label>
      <p className="text-sm text-muted">{t("swapText")}</p>
      <div className="flex flex-wrap gap-2"><button className="btn" disabled={busy}>{t("swapMake")}</button><button type="button" className="btn-quiet" disabled={busy} onClick={() => setOpen(false)}>{t("cancel")}</button></div>
      <p role="status" className={busy ? "text-sm" : ""}>{busy && t("swapWaiting")}</p>
      {error && <p role="alert" className="rounded-2xl bg-blush px-4 py-3 text-sm">{t(error, { n: SWAP_LIMIT })}{error === "peSignIn" && <> <Link className="font-semibold text-rose-deep underline" href={`/${lang}/sign-in`}>{t("signIn")}</Link></>}</p>}
    </form>
  );
}
