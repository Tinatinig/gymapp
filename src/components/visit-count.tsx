"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "@/lib/auth-client";

let last = "";
/** Tells the server which page was opened, once for each page. The admin's own visits are not counted. */
export function VisitCount() {
  const path = usePathname(), { data, isPending } = useSession(), member = !!data, admin = !!data?.user.admin;
  useEffect(() => {
    if (isPending || admin || path === last) return;
    // Only the first page after a full load knows where she came from.
    const start = last ? {} : { from: document.referrer, campaign: new URLSearchParams(location.search).get("utm_source") };
    last = path;
    fetch("/api/visit", { method: "POST", keepalive: true, body: JSON.stringify({ path, member, ...start }) }).catch(() => {});
  }, [path, isPending, admin, member]);
  return null;
}
