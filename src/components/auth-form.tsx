"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient, authError, useSession } from "@/lib/auth-client";
import type { Key } from "@/lib/i18n";
import { read } from "@/lib/store";
import { syncNow } from "@/lib/sync";
import { useApp } from "./context";
import { PageHead } from "./ui";

export function AuthForm({ mode }: { mode: "in" | "up" }) {
  const { t, lang } = useApp();
  const router = useRouter();
  const { data } = useSession();
  const [error, setError] = useState<Key | null>(null);
  const [busy, setBusy] = useState(false);
  const up = mode === "up";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? "");
    setBusy(true); setError(null);
    try {
      const { data, error } = up
        ? await authClient.signUp.email({ name: v("name").trim(), email: v("email").trim(), password: v("password") })
        : await authClient.signIn.email({ email: v("email").trim(), password: v("password") });
      if (error) return setError(authError(error));
      // Load her data before leaving, so the next page does not show an empty app. It is retried later if this fails.
      await syncNow(data.user.id).catch(console.warn);
      router.replace(`/${lang}${read().profile ? "" : "/onboarding"}`);
    } catch (e) {
      console.error(e);
      setError("authFailed");
    } finally { setBusy(false); }
  }

  if (data && !busy) return (
    <div className="mx-auto max-w-md"><PageHead title={t("signedInAs", { name: data.user.name })} text={data.user.email} />
      <div className="flex flex-wrap gap-3"><Link className="btn" href={`/${lang}`}>{t("goHome")}</Link><Link className="btn-quiet" href={`/${lang}/settings`}>{t("settings")}</Link></div></div>
  );
  return (
    <div className="mx-auto max-w-md">
      <PageHead title={t(up ? "signUp" : "signIn")} text={t(up ? "signUpText" : "signInText")} />
      <form className="card grid gap-4 p-6!" onSubmit={submit}>
        {up && <label><span className="label">{t("name")}</span><input className="input" name="name" autoComplete="given-name" required maxLength={60} /></label>}
        <label><span className="label">{t("email")}</span><input className="input" name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label><span className="label">{t("password")}</span><input className="input" name="password" type="password" autoComplete={up ? "new-password" : "current-password"} required minLength={up ? 8 : undefined} maxLength={128} />
          {up && <span className="mt-1 block text-sm text-muted">{t("authPassword")}</span>}</label>
        {up && <p className="text-sm text-muted">{t("signUpData")}</p>}
        <p role="alert" className={error ? "rounded-2xl bg-blush px-4 py-3 text-sm" : "hidden"}>{error && t(error)}</p>
        <button className="btn" disabled={busy}>{t(up ? "signUp" : "signIn")}</button>
      </form>
      <p className="mt-5 text-center text-muted">{t(up ? "haveAccount" : "noAccount")} <Link className="inline-flex min-h-11 items-center font-semibold text-rose" href={`/${lang}/${up ? "sign-in" : "sign-up"}`}>{t(up ? "signIn" : "signUp")}</Link></p>
    </div>
  );
}
