"use client";
import { useState } from "react";
import { deleteMessage, setMessageDone } from "@/app/[lang]/admin/actions";
import { useApp } from "./context";

export function MessageActions({ id, done }: { id: string; done: boolean }) {
  const { t } = useApp();
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  async function run(job: Promise<boolean>) {
    setBusy(true); setFailed(false);
    setFailed(!(await job.catch((e) => { console.error(e); return false; })));
    setBusy(false);
  }
  return <>
    <button type="button" className="btn-quiet" disabled={busy} onClick={() => run(setMessageDone(id, !done))}>{t(done ? "aReopen" : "aDone")}</button>
    <button type="button" className="min-h-11 px-2 text-sm font-semibold text-rose-deep" disabled={busy} onClick={() => { if (confirm(t("aDeleteSure"))) run(deleteMessage(id)); }}>{t("remove")}</button>
    <span role="alert" className={failed ? "w-full text-sm font-semibold text-rose-deep" : "hidden"}>{failed && t("ctFailed")}</span>
  </>;
}
