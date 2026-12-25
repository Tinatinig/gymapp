import { useSyncExternalStore } from "react";

/** How she likes to train on this device. */
export type PlayerPrefs = { /** The list is open. */ list: boolean; short: boolean; sound: boolean; /** At her own pace: no set starts by itself. */ own: boolean };
const KEY = "nami:player", CHANGED = "player-prefs", DEFAULTS: PlayerPrefs = { list: false, short: false, sound: true, own: false };

const subscribe = (f: () => void) => { window.addEventListener(CHANGED, f); return () => window.removeEventListener(CHANGED, f); };
function parse(raw: string): PlayerPrefs {
  try { return { ...DEFAULTS, ...JSON.parse(raw) }; } catch { return DEFAULTS; }
}
export function usePlayerPrefs() {
  const prefs = parse(useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) ?? "", () => ""));
  const set = (change: Partial<PlayerPrefs>) => { localStorage.setItem(KEY, JSON.stringify({ ...prefs, ...change })); window.dispatchEvent(new Event(CHANGED)); };
  return [prefs, set] as const;
}
