import { sourceOf } from "./visits.ts";

export type Signup = { signupCountry?: string; signupCity?: string; signupDevice?: string; /** Empty when she came directly. Missing on accounts made before it was saved. */ signupSource?: string };

const SYSTEMS: [RegExp, string][] = [[/iPhone/, "iPhone"], [/iPad/, "iPad"], [/Android/, "Android"], [/Windows/, "Windows"], [/Mac OS X/, "Mac"], [/Linux|CrOS/, "Linux"]];
// Most browsers also name Chrome or Safari, so those two come last.
const BROWSERS: [RegExp, string][] = [[/Instagram/, "Instagram"], [/FBAN|FBAV/, "Facebook"], [/TikTok|musical_ly/, "TikTok"], [/Edg/, "Edge"], [/OPR\/|OPT\//, "Opera"], [/SamsungBrowser/, "Samsung Internet"], [/Firefox|FxiOS/, "Firefox"], [/Chrome|CriOS/, "Chrome"], [/Safari/, "Safari"]];
export function deviceOf(agent: string) {
  const name = (list: [RegExp, string][]) => list.find(([r]) => r.test(agent))?.[1];
  return [name(SYSTEMS), name(BROWSERS)].filter(Boolean).join(", ");
}
const decode = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

/** Where an account was made from. Vercel works out the place from the address of the visitor; elsewhere it is missing.
    `arrival` is what arrival.ts read, as sent by the browser with Google sign-in. With an email it comes as a header. */
export function signupInfo(h: Headers | undefined, arrival: unknown = h?.get("x-arrival")): Signup {
  const came = typeof arrival === "string" ? new URLSearchParams(arrival.slice(0, 4000)) : null;
  const country = h?.get("x-vercel-ip-country") ?? "", city = decode(h?.get("x-vercel-ip-city") ?? "").slice(0, 100), device = deviceOf(h?.get("user-agent") ?? "");
  return { ...(/^[A-Z]{2}$/.test(country) && { signupCountry: country }), ...(city && { signupCity: city }), ...(device && { signupDevice: device }),
    ...(came && { signupSource: sourceOf({ campaign: came.get("campaign"), from: came.get("from"), host: h?.get("host") ?? "", browser: device.split(", ").at(-1)! }) }) };
}
/** Older accounts have no source, but the browser inside an app gives it away. */
export const accountSource = (u: Signup) => u.signupSource ?? ["Instagram", "Facebook", "TikTok"].find((app) => u.signupDevice?.endsWith(app));
