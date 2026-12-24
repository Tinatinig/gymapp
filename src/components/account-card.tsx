"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient, authError, useSession } from "@/lib/auth-client";
import type { Key } from "@/lib/i18n";
import { disablePush } from "@/lib/push-client";
import { clearAll, read, readSync } from "@/lib/store";
import { syncNow } from "@/lib/sync";
import { useApp } from "./context";

export function AccountCard() {
  const { t, lang } = useApp();
  const { data, isPending } = useSession();
  const [msg, setMsg] = useState<Key | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const failed = () => setMsg("syncFailed"), ok = () => setMsg((m) => (m === "syncFailed" ? null : m));
    window.addEventListener("account-sync-failed", failed);
    window.addEventListener("account-synced", ok);
    return () => { window.removeEventListener("account-sync-failed", failed); window.removeEventListener("account-synced", ok); };
  }, []);

  if (isPending) return <section className="card h-24" aria-busy="true" />;
  if (!data) return (
    <section className="card"><h2 className="font-semibold">{t("account")}</h2><p className="mt-1 mb-4 text-sm text-muted">{t("accountText")}</p>
      <div className="flex flex-wrap gap-3"><Link className="btn" href={`/${lang}/sign-up`}>{t("signUp")}</Link><Link className="btn-quiet" href={`/${lang}/sign-in`}>{t("signIn")}</Link></div></section>
  );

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
  const remove = (password: string) => act(async () => {
    if (read().push) await disablePush();
    const { error } = await authClient.deleteUser({ password });
    if (error) return authError(error);
    clearAll();
    setDeleting(false);
    return null;
  });

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-semibold">{data.user.name}</h2><p className="text-sm text-muted">{data.user.email}</p></div><button className="btn-quiet" disabled={busy} onClick={signOut}>{t("signOut")}</button></div>
      <p className="mt-3 text-sm text-muted">{t("accountData")}</p>
      <p role="status" className={msg ? "mt-4 rounded-2xl bg-sand px-4 py-3 text-sm" : ""}>{msg && t(msg)}</p>
      {deleting ? (
        <form className="mt-4 grid gap-3 border-t border-line pt-4" onSubmit={(e) => { e.preventDefault(); remove(String(new FormData(e.currentTarget).get("password"))); }}>
          <p className="text-sm">{t("deleteAccountText")}</p>
          <label><span className="label">{t("password")}</span><input className="input" type="password" name="password" autoComplete="current-password" required /></label>
          <div className="flex flex-wrap gap-3"><button className="btn" disabled={busy}>{t("deleteAccount")}</button><button type="button" className="btn-quiet" onClick={() => setDeleting(false)}>{t("cancel")}</button></div>
        </form>
      ) : <button className="mt-2 min-h-11 text-sm font-semibold text-rose-deep" onClick={() => setDeleting(true)}>{t("deleteAccount")}</button>}
    </section>
  );
}
