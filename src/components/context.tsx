"use client";
import { createContext, use, type ReactNode } from "react";
import { useSession } from "@/lib/auth-client";
import { translator } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

const Ctx = createContext<{ lang: Lang; unlocked: boolean }>({ lang: "en", unlocked: false });
/** `unlocked` opens Premium for everyone. Otherwise it follows her own plan. */
export function AppContext({ lang, unlocked, children }: { lang: Lang; unlocked: boolean; children: ReactNode }) {
  const premium = !!useSession().data?.user.premium;
  return <Ctx value={{ lang, unlocked: unlocked || premium }}>{children}</Ctx>;
}
export function useApp() {
  const { lang, unlocked } = use(Ctx);
  return { lang, unlocked, t: translator(lang) };
}
