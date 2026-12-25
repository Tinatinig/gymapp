"use client";
import { useSyncExternalStore } from "react";
import { today } from "./dates";
import { emptyState, parseState, toSaved, type SavedState, type State } from "./state";
export type { ActiveProgram, BodyEntry, Lift, Log, State } from "./state";

const KEY = "nami:v1", SYNC = "nami:sync";
/** Which account this browser's data belongs to, the last version it saw, and whether there are unsaved changes. */
export type SyncMeta = { userId: string; rev: number; dirty: boolean };

let cache: State | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((f) => f());

function stored(key: string) {
  try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; }
}
export function read(): State {
  if (cache) return cache;
  const raw = stored(KEY);
  return (cache = raw ? { ...parseState(raw), push: raw.push === true } : emptyState);
}
export const readSync = (): SyncMeta | null => stored(SYNC);
export const writeSync = (m: SyncMeta) => localStorage.setItem(SYNC, JSON.stringify(m));

function subscribe(fn: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) { cache = null; fn(); }
  };
  listeners.add(fn);
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(fn); window.removeEventListener("storage", onStorage); };
}
function write(s: State) {
  cache = s;
  localStorage.setItem(KEY, JSON.stringify(s));
}
export function update(patch: Partial<State> | ((s: State) => Partial<State>)) {
  const s = read();
  write({ ...s, ...(typeof patch === "function" ? patch(s) : patch) });
  const meta = readSync();
  if (meta && !meta.dirty) writeSync({ ...meta, dirty: true });
  notify();
}
/** Takes over a version from the account. This device keeps its own notification switch. */
export function replaceState(s: SavedState) {
  if (JSON.stringify(s) === JSON.stringify(toSaved(read()))) return;
  write({ ...s, push: read().push });
  notify();
}
export function clearAll() {
  localStorage.removeItem(KEY);
  localStorage.removeItem(SYNC);
  cache = null;
  notify();
}
function onNewDay(fn: () => void) {
  const id = setInterval(fn, 30_000);
  document.addEventListener("visibilitychange", fn);
  return () => { clearInterval(id); document.removeEventListener("visibilitychange", fn); };
}
/** Today's date, also after midnight on a page left open, so nothing new is saved to yesterday. */
export const useToday = () => useSyncExternalStore(onNewDay, today, () => "");

/** Null while rendering on the server and during hydration, so date-based UI only runs in the browser. */
export const useStore = () => useSyncExternalStore<State | null>(subscribe, read, () => null);
