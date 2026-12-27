"use client";
import { customSessionClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { getAuth } from "./auth";
import type { Key } from "./i18n";

export const authClient = createAuthClient({ plugins: [customSessionClient<Awaited<ReturnType<typeof getAuth>>>()] });
export const useSession = authClient.useSession;

export function authError(e: { code?: string; status?: number }): Key {
  if (e.status === 429) return "authTooMany";
  switch (e.code) {
    case "INVALID_EMAIL_OR_PASSWORD": return "authWrong";
    case "SESSION_EXPIRED": case "SESSION_NOT_FRESH": return "authFresh";
    case "INVALID_PASSWORD": return "authWrongPassword";
    case "USER_ALREADY_EXISTS": case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL": return "authExists";
    case "INVALID_EMAIL": return "authEmail";
    case "PASSWORD_TOO_SHORT": case "PASSWORD_TOO_LONG": return "authPassword";
    default: return "authFailed";
  }
}

/** The `error` value Google sign-in adds to the address when it sends her back. */
export function googleError(code: string): Key {
  if (code === "account_not_linked") return "googleHasPassword";
  return code === "access_denied" ? "googleCancelled" : "googleFailed";
}
