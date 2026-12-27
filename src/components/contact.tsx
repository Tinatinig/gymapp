"use client";
import Link from "next/link";
import { useState } from "react";
import { useSession } from "@/lib/auth-client";
import type { Key } from "@/lib/i18n";
import { TEXT_MAX, TOPICS } from "@/lib/topics";
import { useApp } from "./context";
import { PageHead } from "./ui";

export function Contact() {
  const { t, lang } = useApp();
  const { data, isPending } = useSession();
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState<Key | null>(null);
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setState("busy"); setError(null);
    let failed: Key | null = null;
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) failed = res.status === 429 ? "ctLimit" : res.status === 400 ? "ctInvalid" : "ctFailed";
    } catch (e) { console.warn(e); failed = "ctFailed"; }
    setError(failed); setState(failed ? "idle" : "sent");
  }
  return (
    <div className="mx-auto max-w-2xl">
      <PageHead title={t("contact")} text={t("ctText")} />
      {state === "sent" ? <div role="status" className="card p-6!"><h2 className="display text-2xl">{t("ctSent")}</h2><p className="mt-2">{t("ctSentText")}</p></div>
        : <form className="card grid gap-5 p-5! sm:p-7!" onSubmit={send}>
          <label><span className="label">{t("ctTopic")}</span><select className="input" name="topic" required defaultValue=""><option value="" disabled>{t("ctPick")}</option>{TOPICS.map((v) => <option key={v} value={v}>{t(`ct_${v}`)}</option>)}</select></label>
          {data ? <p className="text-sm text-muted">{t("ctReply", { email: data.user.email })}</p>
            : <label><span className="label">{t("email")}</span><input className="input" name="email" type="email" autoComplete="email" required maxLength={254} /></label>}
          <label><span className="label">{t("ctMessage")}</span><textarea className="input min-h-40" name="text" required maxLength={TEXT_MAX} /></label>
          <p className="text-sm text-muted">{t("ctCare")} <Link className="font-semibold text-rose-deep underline underline-offset-2" href={`/${lang}/legal/privacy`}>{t("lg_privacy")}</Link></p>
          {error && <p role="alert" className="rounded-2xl bg-blush px-4 py-3 text-sm">{t(error)}</p>}
          <button className="btn justify-self-start px-8!" disabled={state === "busy" || isPending}>{t("ctSend")}</button>
        </form>}
    </div>
  );
}
