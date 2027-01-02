"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Fragment, Suspense, useState } from "react";
import { arrival } from "@/lib/arrival";
import { authClient, authError, googleError, useSession } from "@/lib/auth-client";
import type { Key } from "@/lib/i18n";
import { read } from "@/lib/store";
import { syncNow } from "@/lib/sync";
import { useApp } from "./context";
import { Cover } from "./media";
import { NEXT_KEY } from "./premium";
import { PageHead } from "./ui";

const Alert = ({ error }: { error: Key | null }) => {
  const { t } = useApp();
  return <p role="alert" className={error ? "rounded-2xl bg-blush px-4 py-3 text-sm" : "hidden"}>{error && t(error)}</p>;
};
function ReturnError() {
  const { t } = useApp();
  const params = useSearchParams(), code = params.get("error");
  if (!code && params.has("signed-out")) return <p role="status" className="rounded-2xl bg-sage px-4 py-3 text-sm text-sage-ink">{t("signedOut")}</p>;
  return <Alert error={code ? googleError(code) : null} />;
}
const GoogleLogo = () => (
  <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
);

/** Where she goes after signing in: back to the offer she came from. */
function home(lang: string) {
  let next = null;
  try { next = sessionStorage.getItem(NEXT_KEY); sessionStorage.removeItem(NEXT_KEY); } catch { /* private mode */ }
  return next && /^(premium|mama|challenges\/[a-z0-9-]+)$/.test(next) ? `/${lang}/${next}` : null;
}

export function AuthForm({ mode, google }: { mode: "in" | "up"; google: boolean }) {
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
        ? await authClient.signUp.email({ name: v("name").trim(), email: v("email").trim(), password: v("password") }, { headers: { "x-arrival": String(new URLSearchParams(arrival())) } })
        : await authClient.signIn.email({ email: v("email").trim(), password: v("password") });
      if (error) return setError(authError(error));
      // Load her data before leaving, so the next page does not show an empty app. It is retried later if this fails.
      await syncNow(data.user.id).catch(console.warn);
      router.replace(home(lang) ?? `/${lang}${read().profile ? "" : "/onboarding"}`);
    } catch (e) {
      console.error(e);
      setError("authFailed");
    } finally { setBusy(false); }
  }

  async function withGoogle() {
    setBusy(true); setError(null);
    try {
      const next = home(lang);
      const { error } = await authClient.signIn.social({
        provider: "google", callbackURL: next ?? `/${lang}`, newUserCallbackURL: next ?? `/${lang}${read().profile ? "" : "/onboarding"}`, errorCallbackURL: `/${lang}/sign-${mode}`, additionalData: { arrival: String(new URLSearchParams(arrival())) },
      });
      if (!error) return; // the browser is leaving for Google
      setError(error.status === 429 ? "authTooMany" : "googleFailed");
    } catch (e) {
      console.error(e);
      setError("googleFailed");
    }
    setBusy(false);
  }

  if (data && !busy) return (
    <div className="mx-auto max-w-md"><PageHead title={t("signedInAs", { name: data.user.name })} text={data.user.email} />
      <div className="flex flex-wrap gap-3"><Link className="btn" href={`/${lang}`}>{t("goHome")}</Link><Link className="btn-quiet" href={`/${lang}/settings`}>{t("settings")}</Link></div></div>
  );
  return (
    <div className="mx-auto max-w-md md:grid md:max-w-4xl md:grid-cols-2 md:items-center md:gap-12">
    <Cover name={up ? "home" : "yoga"} className="hidden h-[32rem] rounded-[2rem] md:block" />
    <div>
      <PageHead title={t(up ? "signUp" : "signIn")} text={t(up ? "signUpText" : "signInText")} />
      <form className="card grid gap-4 p-6!" onSubmit={submit}>
        {error ? <Alert error={error} /> : <Suspense><ReturnError /></Suspense>}
        {google && <>
          <button type="button" className="btn-quiet" disabled={busy} onClick={withGoogle}><GoogleLogo />{t("google")}</button>
          <p className="flex items-center gap-3 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">{t("or")}</p>
        </>}
        {up && <label><span className="label">{t("name")}</span><input className="input" name="name" autoComplete="given-name" required maxLength={60} /></label>}
        <label><span className="label">{t("email")}</span><input className="input" name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label><span className="label">{t("password")}</span><input className="input" name="password" type="password" autoComplete={up ? "new-password" : "current-password"} required minLength={up ? 8 : undefined} maxLength={128} />
          {up && <span className="mt-1 block text-sm text-muted">{t("authPassword")}</span>}</label>
        {/* Google can create an account from the sign-in page too. */}
        {(up || google) && <p className="text-sm text-muted">{t("signUpData")} {t("signUpAgree")} {(["terms", "privacy", "health"] as const).map((d, i) => <Fragment key={d}>{i > 0 && ", "}<Link className="font-semibold text-rose underline underline-offset-2" href={`/${lang}/legal/${d}`}>{t(`lg_${d}`)}</Link></Fragment>)}.</p>}
        <button className="btn" disabled={busy}>{t(up ? "signUp" : "signIn")}</button>
      </form>
      <p className="mt-5 text-center text-muted">{t(up ? "haveAccount" : "noAccount")} <Link className="inline-flex min-h-11 items-center font-semibold text-rose" href={`/${lang}/${up ? "sign-in" : "sign-up"}`}>{t(up ? "signIn" : "signUp")}</Link></p>
    </div>
    </div>
  );
}
