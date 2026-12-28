// While developing, React sometimes blames "this library" for waiting with use() and then finishing without it.
// The only code here that waits like that is Next's own router (layout-router.js); ours calls use() for one context.
// The live build has no such check. Every other error still shows.
// shortcut: hides this one message, remove it when a Next update fixes the router.
// It waits for the page to load, because Next puts its own console.error in place after this file runs.
if (process.env.NODE_ENV === "development") addEventListener("load", () => {
  const show = console.error;
  console.error = (...args: unknown[]) => {
    if (args[0] instanceof Error && args[0].message.startsWith("This library called use() to suspend in a previous render")) return;
    show(...args);
  };
});
