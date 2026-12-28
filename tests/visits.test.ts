import assert from "node:assert/strict";
import { test } from "node:test";
import { isBot, pageOf, perDay, sourceOf, summarize, type Visit } from "../src/lib/visits.ts";

const view = (visitor: string, at: string, more: Partial<Visit> = {}): Visit => ({ at: new Date(at), visitor, path: "/", lang: "en", source: "", country: "GE", system: "iPhone", browser: "Safari", member: false, ...more });

test("a visit ends after 30 minutes without a page, and only its first page has a source", () => {
  const s = summarize([view("a", "2026-01-01T10:10:00Z", { path: "/meals", member: true }), view("a", "2026-01-01T10:00:00Z", { source: "Google" }), view("a", "2026-01-01T11:00:00Z"), view("b", "2026-01-01T10:00:00Z", { source: "Google" })]);
  assert.deepEqual([s.visitors, s.visits, s.views, s.members], [2, 3, 4, 1]);
  assert.equal(Math.round(s.bounce), 67);
  assert.equal(s.seconds, 200);
  assert.deepEqual(s.sources, [{ name: "Google", visitors: 2 }, { name: "", visitors: 1 }]);
  assert.deepEqual(s.pages, [{ name: "/", visitors: 2 }, { name: "/meals", visitors: 1 }]);
});
test("no visits give zeros", () => {
  const { visitors, visits, views, perVisit, bounce, seconds, members, pages } = summarize([]);
  assert.deepEqual([visitors, visits, views, perVisit, bounce, seconds, members], [0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(pages, []);
});
test("days follow the Georgian calendar and empty ones are filled in", () => {
  assert.deepEqual(perDay([view("a", "2026-01-01T21:00:00Z"), view("a", "2026-01-01T21:01:00Z")], "2026-01-01", "2026-01-03").map(({ date, visitors, views }) => ({ date, visitors, views })),
    [{ date: "2026-01-01", visitors: 0, views: 0 }, { date: "2026-01-02", visitors: 1, views: 2 }, { date: "2026-01-03", visitors: 0, views: 0 }]);
});
test("only public pages are counted, without private ids", () => {
  assert.deepEqual(pageOf("/ka"), { lang: "ka", path: "/" });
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
  for (const direct of [{}, { from: "https://fit.example/en" }, { from: "https://accounts.google.com/" }, { from: "javascript:alert(1)" }, { campaign: "<b>" }]) assert.equal(from(direct), "");
});
test("bots are not visitors", () => {
  for (const bot of ["", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "facebookexternalhit/1.1", "curl/8.0"]) assert.ok(isBot(bot), bot);
  assert.ok(!isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1"));
});
