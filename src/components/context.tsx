"use client";
import { createContext, use, type ReactNode } from "react";
import { translator } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

const Ctx = createContext<{ lang: Lang; unlocked: boolean }>({ lang: "en", unlocked: false });
export const AppContext = ({ lang, unlocked, children }: { lang: Lang; unlocked: boolean; children: ReactNode }) => (
  <Ctx value={{ lang, unlocked }}>{children}</Ctx>
);
export function useApp() {
  const { lang, unlocked } = use(Ctx);
  return { lang, unlocked, t: translator(lang) };
}
