"use client";
import { useEffect, useState } from "react";
import { authClient, authError, useSession } from "@/lib/auth-client";
import type { Key } from "@/lib/i18n";
import { disablePush } from "@/lib/push-client";
import { clearAll, read, readSync } from "@/lib/store";
import { syncNow } from "@/lib/sync";
import { useApp } from "./context";

/** Signing out and deleting the account. */
export function AccountActions() {
  const { t } = useApp();
  const { data } = useSession();
  const [msg, setMsg] = useState<Key | null>(null);
  const [busy, setBusy] = useState(false);
  // Which form to show: accounts made with Google have no password to ask for.
  const [deleting, setDeleting] = useState<"password" | "google" | null>(null);
  useEffect(() => {
    const failed = () => setMsg("syncFailed"), ok = () => setMsg((m) => (m === "syncFailed" ? null : m));
    window.addEventListener("account-sync-failed", failed);
    window.addEventListener("account-synced", ok);
    return () => { window.removeEventListener("account-sync-failed", failed); window.removeEventListener("account-synced", ok); };
  }, []);

  if (!data) return null;

  async function act(job: () => Promise<Key | null>) {
    setBusy(true); setMsg(null);
    try { setMsg(await job()); } catch (e) { console.error(e); setMsg("authFailed"); }
    setBusy(false);
  }
  const signOut = () => act(async () => {
    await syncNow(data.user.id).catch(console.warn);
    if (readSync()?.dirty && !confirm(t("signOutUnsaved"))) return null;
    // Her reminders should not keep appearing on a device she signed out of.
    if (read().push) await disablePush();
    const { error } = await authClient.signOut();
    if (error) return authError(error);
    clearAll();
    return null;
  });
  const askDelete = () => act(async () => {
    const { data: accounts, error } = await authClient.listAccounts();
    if (error) return authError(error);
    setDeleting(accounts.some((a) => a.providerId === "credential") ? "password" : "google");
    return null;
  });
  const remove = (password?: string) => act(async () => {
    if (read().push) await disablePush();
    const { error } = await authClient.deleteUser({ password });
    if (error) return authError(error);
    clearAll();
    setDeleting(null);
    return null;
  });

  return (
    <div className="grid justify-items-start gap-4">
      <p className="text-sm text-muted">{t("accountData")}</p>
      <button type="button" className="btn-quiet" disabled={busy} onClick={signOut}>{t("signOut")}</button>
      <p role="status" className={msg ? "rounded-2xl bg-sand px-4 py-3 text-sm" : "-mt-4"}>{msg && t(msg)}</p>
      {deleting ? (
        <form className="grid w-full gap-3 border-t border-line pt-4" onSubmit={(e) => { e.preventDefault(); remove(new FormData(e.currentTarget).get("password")?.toString()); }}>
          <p className="text-sm">{t(deleting === "password" ? "deleteAccountText" : "deleteAccountGoogle")}</p>
          {deleting === "password" && <label><span className="label">{t("password")}</span><input className="input" type="password" name="password" autoComplete="current-password" required /></label>}
          <div className="flex flex-wrap gap-3"><button className="btn" disabled={busy}>{t("deleteAccount")}</button><button type="button" className="btn-quiet" onClick={() => setDeleting(null)}>{t("cancel")}</button></div>
        </form>
      ) : <button className="min-h-11 text-sm font-semibold text-rose-deep" disabled={busy} onClick={askDelete}>{t("deleteAccount")}</button>}
    </div>
  );
}
