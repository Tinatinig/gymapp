"use client";
import { useState } from "react";
import { setAdmin } from "@/app/[lang]/admin/actions";
import { useApp } from "./context";

/** Turns a user's admin access on or off. Shown only to an owner. */
export function AdminSwitch({ id, name, on, verified }: { id: string; name: string; on: boolean; verified: boolean }) {
  const { t } = useApp();
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  async function send() {
    if (!confirm(on ? t("aAdminOffSure", { name }) : `${t("aAdminOnSure", { name })}${verified ? "" : `\n\n${t("aAdminUnproven")}`}`)) return;
    setBusy(true); setFailed(false);
    setFailed(!(await setAdmin(id, !on).catch((e) => { console.error(e); return false; })));
    setBusy(false);
  }
  const label = t(on ? "aStopAdmin" : "aMakeAdmin");
  return <>
    <button type="button" className="btn-quiet px-3.5! text-sm whitespace-nowrap" aria-label={`${label}: ${name}`} disabled={busy} onClick={send}>{label}</button>
    <span role="alert" className="block text-sm font-semibold text-rose-deep empty:hidden">{failed && t("ctFailed")}</span>
  </>;
}
