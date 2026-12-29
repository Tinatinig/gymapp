"use client";
import { createContext, use, type ReactNode } from "react";
import { useSession } from "@/lib/auth-client";
import { translator } from "@/lib/i18n";
import { isMother } from "@/lib/mama";
import type { Lang } from "@/lib/types";

const Ctx = createContext<{ lang: Lang; unlocked: boolean; mama: boolean; canTry: boolean; canTryMama: boolean }>({ lang: "en", unlocked: false, mama: false, canTry: true, canTryMama: true });
/** `unlocked` opens Premium for everyone. Otherwise it follows her own plan. `mama` opens the pregnancy and after-birth plan. `canTry`: the free week is still hers to use. */
export function AppContext({ lang, unlocked, children }: { lang: Lang; unlocked: boolean; children: ReactNode }) {
  const user = useSession().data?.user;
  return <Ctx value={{ lang, unlocked: unlocked || !!user?.premium, mama: unlocked || !!user?.mama, canTry: user?.canTry ?? true, canTryMama: user?.canTryMama ?? true }}>{children}</Ctx>;
}
export function useApp() {
  const app = use(Ctx);
  /** The same rule as isLocked on the server. */
  const locked = (x: { premium: boolean; type?: string }) => x.premium && !(isMother(x) ? app.mama : app.unlocked);
  return { ...app, locked, t: translator(app.lang) };
}
