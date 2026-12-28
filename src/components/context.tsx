"use client";
import { createContext, use, type ReactNode } from "react";
import { useSession } from "@/lib/auth-client";
import { translator } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

const Ctx = createContext<{ lang: Lang; unlocked: boolean; canTry: boolean }>({ lang: "en", unlocked: false, canTry: true });
/** `unlocked` opens Premium for everyone. Otherwise it follows her own plan. `canTry`: the free week is still hers to use. */
export function AppContext({ lang, unlocked, children }: { lang: Lang; unlocked: boolean; children: ReactNode }) {
  const user = useSession().data?.user;
  return <Ctx value={{ lang, unlocked: unlocked || !!user?.premium, canTry: user?.canTry ?? true }}>{children}</Ctx>;
}
export function useApp() {
  const { lang, unlocked, canTry } = use(Ctx);
  return { lang, unlocked, canTry, t: translator(lang) };
}
