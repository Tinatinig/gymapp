"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Loads the page's data again every 20 seconds and when she comes back to the tab. What is typed or scrolled stays. */
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const load = () => { if (document.visibilityState === "visible") router.refresh(); };
    const id = setInterval(load, 20_000);
    document.addEventListener("visibilitychange", load);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", load); };
  }, [router]);
  return null;
}
