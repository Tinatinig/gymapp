"use client";

let first: { campaign: string; from: string } | undefined;
/** The site or link that brought her here. Kept in memory only, so nothing is stored on her device.
    shortcut: a full page load that is not a change of language forgets the link, though the site is often still known. Keep it in the browser, and say so on the Cookies page, if too many accounts end up as direct. */
export function arrival() {
  // Coming from our own pages or back from Google sign-in says nothing.
  const own = document.referrer.startsWith(`${location.origin}/`) || document.referrer.startsWith("https://accounts.google.com/");
  return (first ??= { campaign: new URLSearchParams(location.search).get("utm_source") ?? "", from: own ? "" : document.referrer.slice(0, 500) });
}

/** The same address with her source in it, for links that load the whole page again. */
export function withArrival(path: string) {
  const { campaign, from } = arrival(), source = campaign || (URL.canParse(from) ? new URL(from).hostname : "");
  return source ? `${path}?utm_source=${encodeURIComponent(source)}` : path;
}
