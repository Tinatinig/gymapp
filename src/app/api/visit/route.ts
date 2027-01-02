import { readJson, sameOrigin } from "@/lib/api";
import { saveVisit } from "@/lib/db";
import { deviceOf, signupInfo } from "@/lib/signup";
import { isBot, pageOf, sourceOf } from "@/lib/visits";

const SYSTEMS = new Set(["iPhone", "iPad", "Android", "Windows", "Mac", "Linux"]);

/** Counts one opened page for the Statistics page of the admin. No cookie, account or internet address is stored. */
export async function POST(req: Request) {
  const done = new Response(null, { status: 204 }), agent = req.headers.get("user-agent") ?? "";
  // Local work and previews use the same database, and would mix in.
  if (process.env.VERCEL_ENV !== "production" || !sameOrigin(req) || isBot(agent)) return done;
  const raw = await req.text(), body = raw.length <= 4000 ? readJson(raw) : {}, page = pageOf(body.path);
  if (!page) return done;
  // deviceOf gives "iPhone, Safari", or only one of the two when the other is unknown.
  const parts = deviceOf(agent).split(", "), system = parts.find((p) => SYSTEMS.has(p)) ?? "", browser = parts.find((p) => p !== system) ?? "";
  await saveVisit(`${req.headers.get("x-real-ip") ?? ""} ${agent}`, {
    ...page, system, browser, country: signupInfo(req.headers).signupCountry ?? "", member: body.member === true,
    source: sourceOf({ campaign: body.campaign, from: body.from, host: req.headers.get("host") ?? "", browser }),
  });
  return done;
}
