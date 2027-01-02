import { addDays } from "./dates.ts";
import { adminDay } from "./premium.ts";
import type { Lang } from "./types.ts";

/** One opened page. `visitor` is a scrambled code that changes every day. An empty `source` means she came directly; other empty texts are unknown. */
export type Visit = { at: Date; visitor: string; path: string; lang: Lang; source: string; country: string; system: string; browser: string; member: boolean };
export type Top = { name: string; visitors: number }[];

const PAUSE = 30 * 60_000;
const unique = (list: Visit[]) => new Set(list.map((v) => v.visitor)).size;
function top(list: Visit[], key: "path" | "source" | "country" | "system" | "lang"): Top {
  return [...Map.groupBy(list, (v) => v[key])].map(([name, vs]) => ({ name, visitors: unique(vs) })).sort((a, b) => b.visitors - a.visitors || a.name.localeCompare(b.name));
}

/** The numbers of the Statistics page. A visit ends after 30 minutes without a new page. */
export function summarize(all: Visit[]) {
  const visits: Visit[][] = [];
  for (const views of Map.groupBy(all, (v) => v.visitor).values()) {
    let last = -Infinity;
    for (const v of views.toSorted((a, b) => +a.at - +b.at)) {
      if (+v.at - last > PAUSE) visits.push([]);
      visits.at(-1)!.push(v);
      last = +v.at;
    }
  }
  const n = visits.length || 1, length = visits.reduce((sum, v) => sum + +v.at(-1)!.at - +v[0].at, 0);
  return {
    visitors: unique(all), visits: visits.length, views: all.length,
    bounce: (visits.filter((v) => v.length === 1).length / n) * 100, seconds: length / n / 1000,
    // Later pages of a visit are opened from the site itself, so only the first one knows the source.
    parts: top(all.map((v) => ({ ...v, path: `/${v.path.split("/")[1]}` })), "path"), signUp: unique(all.filter((v) => v.path === "/sign-up")), sources: top(visits.map((v) => v[0]), "source"), countries: top(all, "country"),
    systems: top(all, "system"), langs: top(all, "lang"),
  };
}

/** Every source with its visitors and with the accounts made from it. An account without a known source is left out. */
export function bySource(visitors: Top, accounts: { source?: string; premium: boolean }[]) {
  const made = Map.groupBy(accounts.filter((a) => a.source !== undefined), (a) => a.source!);
  return [...new Set([...visitors.map((v) => v.name), ...made.keys()])].map((name) => {
    const own = made.get(name) ?? [];
    return { name, visitors: visitors.find((v) => v.name === name)?.visitors ?? 0, accounts: own.length, premium: own.filter((a) => a.premium).length };
  }).sort((a, b) => b.visitors - a.visitors || b.accounts - a.accounts);
}

/** The same numbers for every single day. The code of a visitor changes with the day, so no visit runs into the next one. */
export function perDay(visits: Visit[], from: string, to: string) {
  const days = Map.groupBy(visits, (v) => adminDay(v.at)), out: ({ date: string } & ReturnType<typeof summarize>)[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) out.push({ date, ...summarize(days.get(date) ?? []) });
  return out;
}

const PAGES = new Set(["", "workouts", "programs", "plan", "meals", "cycle", "progress", "challenges", "personal", "premium", "mama", "settings", "sign-in", "sign-up", "onboarding", "contact", "legal"]);
/** The page without its language, or null for an address that is not a public page. */
export function pageOf(address: unknown): { lang: Lang; path: string } | null {
  const m = typeof address === "string" && address.length <= 150 ? /^\/(ka|en|es)((?:\/[\w-]+)*)\/?$/.exec(address) : null;
  if (!m || !PAGES.has(m[2].split("/")[1] ?? "")) return null;
  // The id of a personal plan belongs to one account.
  return { lang: m[1] as Lang, path: m[2].replace(/^\/personal\/.+/, "/personal/…") || "/" };
}

const NAMES: [RegExp, string][] = [[/^mail\.google\.com$|^com\.google\.android\.gm$/, "Gmail"], [/(^|\.)google\.|^google$/, "Google"], [/(^|\.)facebook\.(com|katana)$|^(facebook|fb)$/, "Facebook"], [/(^|\.)instagram\.(com|android)$|^(instagram|ig)$/, "Instagram"], [/(^|\.)threads\.(net|com)$|^threads$/, "Threads"],
  [/(^|\.)messenger\.com$|^messenger$/, "Messenger"], [/(^|\.)whatsapp\.com$|^(wa\.me|com\.whatsapp|whatsapp)$/, "WhatsApp"], [/(^|\.)telegram\.(org|messenger)$|^(t\.me|telegram)$/, "Telegram"], [/(^|\.)chatgpt\.com$|^chatgpt$/, "ChatGPT"], [/(^|\.)tiktok\.com$|^tiktok$/, "TikTok"],
  [/(^|\.)(youtube\.com|youtu\.be)$|^youtube$/, "YouTube"], [/^t\.co$|(^|\.)(twitter|x)\.com$|^twitter$/, "X"], [/(^|\.)pinterest\.|^pinterest$/, "Pinterest"], [/(^|\.)linkedin\.com$|^(lnkd\.in|linkedin)$/, "LinkedIn"],
  [/(^|\.)bing\.com$|^bing$/, "Bing"], [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"], [/(^|\.)yandex\./, "Yandex"]];
/** Where she came from: the utm_source of a link, the site before this one, or the app whose browser she uses. */
export function sourceOf({ campaign, from, host, browser }: { campaign?: unknown; from?: unknown; host: string; browser: string }) {
  const tag = typeof campaign === "string" ? campaign.trim().toLowerCase().replace(/^www\./, "") : "";
  const site = typeof from === "string" && URL.canParse(from) && /^(https?|android-app):/.test(from) ? new URL(from) : null;
  // Coming back from Google sign-in is not a visit from Google.
  const before = site && site.host !== host && site.hostname !== "accounts.google.com" ? site.hostname.replace(/^www\./, "") : "";
  const name = /^[\w.-]{1,60}$/.test(tag) ? tag : before.slice(0, 60);
  return name ? NAMES.find(([r]) => r.test(name))?.[1] ?? name : !site && ["Instagram", "Facebook", "TikTok"].includes(browser) ? browser : "";
}

export const isBot = (agent: string) => !agent || /bot\b|bot[/;)]|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python|axios|node-fetch|monitor/i.test(agent);
