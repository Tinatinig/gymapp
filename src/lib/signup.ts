export type Signup = { signupCountry?: string; signupCity?: string; signupDevice?: string };

const SYSTEMS: [RegExp, string][] = [[/iPhone/, "iPhone"], [/iPad/, "iPad"], [/Android/, "Android"], [/Windows/, "Windows"], [/Mac OS X/, "Mac"], [/Linux|CrOS/, "Linux"]];
// Most browsers also name Chrome or Safari, so those two come last.
const BROWSERS: [RegExp, string][] = [[/Instagram/, "Instagram"], [/FBAN|FBAV/, "Facebook"], [/TikTok|musical_ly/, "TikTok"], [/Edg/, "Edge"], [/OPR\/|OPT\//, "Opera"], [/SamsungBrowser/, "Samsung Internet"], [/Firefox|FxiOS/, "Firefox"], [/Chrome|CriOS/, "Chrome"], [/Safari/, "Safari"]];
export function deviceOf(agent: string) {
  const name = (list: [RegExp, string][]) => list.find(([r]) => r.test(agent))?.[1];
  return [name(SYSTEMS), name(BROWSERS)].filter(Boolean).join(", ");
}
const decode = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

/** Where an account was made from. Vercel works out the place from the address of the visitor; elsewhere it is missing. */
export function signupInfo(h: Headers | undefined): Signup {
  const country = h?.get("x-vercel-ip-country") ?? "", city = decode(h?.get("x-vercel-ip-city") ?? "").slice(0, 100), device = deviceOf(h?.get("user-agent") ?? "");
  return { ...(/^[A-Z]{2}$/.test(country) && { signupCountry: country }), ...(city && { signupCity: city }), ...(device && { signupDevice: device }) };
}
