"use client";
import { useState } from "react";
import { authClient, authError } from "@/lib/auth-client";
import type { Key } from "@/lib/i18n";
import { disablePush } from "@/lib/push-client";
import { hasData } from "@/lib/state";
import { clearAll, read, readSync } from "@/lib/store";
import { syncNow } from "@/lib/sync";
import { useApp } from "./context";
import { Icon } from "./ui";

/** Signs out with one tap. It asks first only when something would be lost. */
export function SignOut({ userId, className = "" }: { userId: string; className?: string }) {
  const { t, lang } = useApp();
  const [busy, setBusy] = useState(false), [error, setError] = useState<Key | null>(null);
  const unsaved = () => readSync()?.dirty !== false && hasData(read());

  async function leave(): Promise<Key | null> {
    if (unsaved()) await syncNow(userId).catch(console.warn);
    if (unsaved() && !confirm(t("signOutUnsaved"))) return null;
    // Her reminders should not keep appearing on a device she signed out of.
    if (read().push) await disablePush();
    const { error } = await authClient.signOut();
    if (error) return authError(error);
    clearAll();
    // A full page load, so nothing of hers stays in memory on a shared device.
    location.replace(`/${lang}/sign-in?signed-out`);
    return null;
  }
  async function press() {
    setBusy(true); setError(null);
    try { setError(await leave()); } catch (e) { console.error(e); setError("authFailed"); }
    setBusy(false);
  }
  return <>
    <button type="button" className={className} disabled={busy} onClick={press}><Icon name="leave" />{t(busy ? "signingOut" : "signOut")}</button>
    {error && <p role="alert" className="px-3 py-2 text-sm font-semibold text-rose-deep">{t(error)}</p>}
  </>;
}
