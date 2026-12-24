"use client";
import { useEffect } from "react";
import { syncPush } from "@/lib/push-client";
import { useStore } from "@/lib/store";
import { useApp } from "./context";

/** Keeps the server's reminder schedule up to date whenever settings or cycle data change. */
export function PushSync() {
  const s = useStore();
  const { lang } = useApp();
  const { push, reminders, periodDays, profile } = s ?? {};
  useEffect(() => {
    if (!s || !push) return;
    const id = setTimeout(() => syncPush(s, lang).catch(() => window.dispatchEvent(new Event("push-sync-failed"))), 800);
    return () => clearTimeout(id);
    // Only the listed parts affect reminders; logging water should not call the server.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [push, reminders, periodDays, profile, lang]);
  return null;
}
