import assert from "node:assert/strict";
import { test } from "node:test";
import { accountSource, signupInfo } from "../src/lib/signup.ts";
import { bySource, isBot, pageOf, perDay, sourceOf, summarize, type Visit } from "../src/lib/visits.ts";

const view = (visitor: string, at: string, more: Partial<Visit> = {}): Visit => ({ at: new Date(at), visitor, path: "/", lang: "en", source: "", country: "GE", system: "iPhone", browser: "Safari", member: false, ...more });

test("a visit ends after 30 minutes without a page, and only its first page has a source", () => {
  const s = summarize([view("a", "2026-01-01T10:10:00Z", { path: "/meals/week" }), view("a", "2026-01-01T10:00:00Z", { source: "Google" }), view("a", "2026-01-01T11:00:00Z"), view("b", "2026-01-01T10:00:00Z", { source: "Google" })]);
  assert.deepEqual([s.visitors, s.visits, s.views], [2, 3, 4]);
  assert.equal(Math.round(s.bounce), 67);
  assert.equal(s.seconds, 200);
  assert.deepEqual(s.sources, [{ name: "Google", visitors: 2 }, { name: "", visitors: 1 }]);
  assert.deepEqual(s.parts, [{ name: "/", visitors: 2 }, { name: "/meals", visitors: 1 }]);
});
test("no visits give zeros", () => {
  const { visitors, visits, views, bounce, seconds, signUp, parts } = summarize([]);
  assert.deepEqual([visitors, visits, views, bounce, seconds, signUp], [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(parts, []);
});
test("days follow the Georgian calendar and empty ones are filled in", () => {
  assert.deepEqual(perDay([view("a", "2026-01-01T21:00:00Z"), view("a", "2026-01-01T21:01:00Z")], "2026-01-01", "2026-01-03").map(({ date, visitors, views }) => ({ date, visitors, views })),
    [{ date: "2026-01-01", visitors: 0, views: 0 }, { date: "2026-01-02", visitors: 1, views: 2 }, { date: "2026-01-03", visitors: 0, views: 0 }]);
});
test("only public pages are counted, without private ids", () => {
  assert.deepEqual(pageOf("/ka"), { lang: "ka", path: "/" });
  assert.deepEqual(pageOf("/en/mama"), { lang: "en", path: "/mama" });
  assert.deepEqual(pageOf("/en/workouts/home-core/"), { lang: "en", path: "/workouts/home-core" });
  assert.deepEqual(pageOf("/es/personal/1234-abcd/play"), { lang: "es", path: "/personal/…" });
  for (const no of ["/en/admin/users", "/en/wp-login", "/fr", "/en/<script>", "en", "", null, "/en/workouts/" + "x".repeat(200)]) assert.equal(pageOf(no), null);
});
test("the source is a campaign, another site or an in-app browser", () => {
  const from = (o: object) => sourceOf({ host: "fit.example", browser: "Safari", ...o });
  assert.equal(from({ from: "https://www.google.com/" }), "Google");
  assert.equal(from({ from: "https://l.instagram.com/?u=x" }), "Instagram");
  assert.equal(from({ from: "https://www.blog.example/a?b" }), "blog.example");
  assert.equal(from({ from: "https://www.google.com/", campaign: "ig" }), "Instagram");
  assert.equal(from({ from: "", browser: "TikTok" }), "TikTok");
  for (const [site, name] of [["android-app://com.google.android.googlequicksearchbox/", "Google"], ["android-app://com.instagram.android/", "Instagram"], ["https://mail.google.com/", "Gmail"], ["https://l.threads.com/", "Threads"], ["https://t.me/x", "Telegram"]]) assert.equal(from({ from: site }), name);
  assert.equal(from({ campaign: "chatgpt.com" }), "ChatGPT");
  // A change of language passes the site on as a campaign.
  assert.equal(from({ campaign: "www.google.com" }), "Google");
  assert.equal(from({ campaign: "l.instagram.com", from: "https://fit.example/en" }), "Instagram");
  assert.equal(from({ campaign: "www.blog.example" }), "blog.example");
  for (const direct of [{}, { from: "https://fit.example/en" }, { from: "https://accounts.google.com/" }, { from: "javascript:alert(1)" }, { campaign: "<b>" }]) assert.equal(from(direct), "");
});
test("an account keeps the source it came from", () => {
  const h = (arrival?: string) => new Headers({ host: "fit.example", "user-agent": "iPhone Safari", ...(arrival !== undefined && { "x-arrival": arrival }) });
  assert.equal(signupInfo(h("from=&campaign=ig")).signupSource, "Instagram");
  assert.equal(signupInfo(h(), "from=https%3A%2F%2Fwww.google.com%2F&campaign=").signupSource, "Google");
  assert.equal(signupInfo(h("from=https%3A%2F%2Ffit.example%2Fen&campaign=")).signupSource, "");
  assert.ok(!("signupSource" in signupInfo(h())));
  assert.equal(accountSource({ signupDevice: "iPhone, Instagram" }), "Instagram");
  assert.equal(accountSource({ signupDevice: "iPhone, Instagram", signupSource: "" }), "");
  assert.equal(accountSource({ signupDevice: "Mac, Chrome" }), undefined);
});
test("sources show visitors, accounts and Premium together", () => {
  assert.deepEqual(bySource([{ name: "Google", visitors: 3 }, { name: "", visitors: 1 }], [{ source: "Google", premium: true }, { source: "Google", premium: false }, { source: "TikTok", premium: false }, { premium: true }]),
    [{ name: "Google", visitors: 3, accounts: 2, premium: 1 }, { name: "", visitors: 1, accounts: 0, premium: 0 }, { name: "TikTok", visitors: 0, accounts: 1, premium: 0 }]);
});
test("bots are not visitors", () => {
  for (const bot of ["", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "facebookexternalhit/1.1", "curl/8.0"]) assert.ok(isBot(bot), bot);
  assert.ok(!isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1"));
});
