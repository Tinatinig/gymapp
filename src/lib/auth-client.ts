"use client";
import { createAuthClient } from "better-auth/react";
import type { Key } from "./i18n";

export const authClient = createAuthClient();
export const useSession = authClient.useSession;

export function authError(e: { code?: string; status?: number }): Key {
  if (e.status === 429) return "authTooMany";
  switch (e.code) {
    case "INVALID_EMAIL_OR_PASSWORD": return "authWrong";
    case "INVALID_PASSWORD": return "authWrongPassword";
    case "USER_ALREADY_EXISTS": case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL": return "authExists";
    case "INVALID_EMAIL": return "authEmail";
    case "PASSWORD_TOO_SHORT": case "PASSWORD_TOO_LONG": return "authPassword";
    default: return "authFailed";
  }
}
