import { NextResponse, type NextRequest } from "next/server";

/** Sends visitors without a language in the address to Georgian, Spanish or English. */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (/^\/(ka|en|es)(\/|$)/.test(pathname)) return;
  const saved = req.cookies.get("lang")?.value;
  const accepted = req.headers.get("accept-language")?.toLowerCase() ?? "";
  const lang = saved && /^(ka|en|es)$/.test(saved) ? saved : /(^|[,\s])ka\b/.test(accepted) ? "ka" : accepted.match(/(?:^|[,\s])(en|es)\b/)?.[1] ?? "en";
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}
export const config = { matcher: ["/((?!api|admin|_next|.*\\..*).*)"] };
