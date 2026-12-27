export const THEMES = ["light", "dark", "auto"] as const;
export type Theme = (typeof THEMES)[number];
const KEY = "nami:theme";

/** Runs in the page's head, before anything is painted, so a dark page never flashes white.
 *  It also follows the device's setting and changes made in another tab. */
export const themeScript = `(function(){var d=document.documentElement,q=matchMedia("(prefers-color-scheme: dark)");
function apply(){var t=null;try{t=localStorage.getItem("${KEY}")}catch(e){}
var k=t==="dark"||(t!=="light"&&q.matches);d.dataset.theme=k?"dark":"light";
document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=k?"#150a1d":"#fdf8fc"});
dispatchEvent(new Event("themechange"))}
window.applyTheme=apply;apply();q.addEventListener("change",apply);addEventListener("storage",apply);document.addEventListener("DOMContentLoaded",apply)})()`;
declare global { interface Window { applyTheme?: () => void } }

export function readTheme(): Theme {
  try { const t = localStorage.getItem(KEY); return THEMES.find((x) => x === t) ?? "auto"; } catch { return "auto"; }
}
export const isDark = () => document.documentElement.dataset.theme === "dark";

/** The new colours spread in a circle from the button that was pressed, where the browser can do that. */
export function setTheme(theme: Theme, from?: Element) {
  try { localStorage.setItem(KEY, theme); } catch { /* private mode: nothing is remembered */ }
  const root = document.documentElement, was = isDark(), willBe = theme === "dark" || (theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  if (was === willBe || !from || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) { window.applyTheme?.(); return; }
  const b = from.getBoundingClientRect();
  root.style.setProperty("--from", `${b.left + b.width / 2}px ${b.top + b.height / 2}px`);
  root.classList.add("theme-spread");
  document.startViewTransition(() => window.applyTheme?.()).finished.finally(() => root.classList.remove("theme-spread"));
}
