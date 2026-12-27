"use client";
import { useSyncExternalStore } from "react";
import { isDark, readTheme, setTheme, THEMES, type Theme } from "@/lib/theme";
import { useApp } from "./context";
import { Choices, Icon } from "./ui";

export const onTheme = (f: () => void) => { window.addEventListener("themechange", f); return () => window.removeEventListener("themechange", f); };
const nothing = () => null;
export const THEME_KEY = { light: "thLight", dark: "thDark", auto: "thAuto" } as const;

/** One tap in the header: light or dark. */
export function ThemeButton() {
  const { t } = useApp();
  const dark = useSyncExternalStore(onTheme, isDark, () => false);
  return (
    <button type="button" aria-label={t(dark ? "thToLight" : "thToDark")} onClick={(e) => setTheme(dark ? "light" : "dark", e.currentTarget)} className="grid size-11 place-items-center rounded-full text-muted hover:text-ink">
      {/* CSS picks the icon, so it is right before the page's code has loaded. */}
      <span className="dark:hidden"><Icon name="moon" /></span><span className="hidden dark:block"><Icon name="sun" /></span>
    </button>
  );
}

/** In Settings, also the choice to follow the device. */
export function ThemeChoice() {
  const { t } = useApp();
  const theme = useSyncExternalStore<Theme | null>(onTheme, readTheme, nothing);
  return <Choices hideLabel label={t("thTitle")} value={theme} onChange={(v) => setTheme(v, document.activeElement ?? undefined)} options={THEMES.map((v) => ({ value: v, label: t(THEME_KEY[v]) }))} />;
}
