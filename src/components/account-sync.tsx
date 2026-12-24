"use client";
import { useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { readSync, useStore } from "@/lib/store";
import { syncNow } from "@/lib/sync";

const quietly = (id: string) => syncNow(id).then(() => window.dispatchEvent(new Event("account-synced")), (e) => { console.warn(e); window.dispatchEvent(new Event("account-sync-failed")); });

/** Loads the account's data on sign-in and when the app is reopened, and saves every change. */
export function AccountSync() {
  const userId = useSession().data?.user.id;
  const state = useStore();
  useEffect(() => {
    if (!userId) return;
    quietly(userId);
    const wake = () => { if (document.visibilityState === "visible") quietly(userId); };
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    return () => { document.removeEventListener("visibilitychange", wake); window.removeEventListener("online", wake); };
  }, [userId]);
  useEffect(() => {
    if (!userId || !readSync()?.dirty) return;
    const id = setTimeout(() => quietly(userId), 800);
    return () => clearTimeout(id);
  }, [userId, state]);
  return null;
}
