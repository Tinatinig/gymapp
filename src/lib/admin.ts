import "server-only";
import { io } from "next/cache";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { getAuth } from "./auth";
import type { Lang } from "./types";

export const getViewer = cache(async () => (await (await getAuth()).api.getSession({ headers: await headers() }))?.user ?? null);
export async function requireAdmin() {
  // Everything after this is read at the moment of the request, also the time.
  await io();
  if (!(await getViewer())?.admin) redirect("/admin");
}
/** The guard of every admin page. */
export async function adminViewer(lang: Lang) {
  const viewer = await getViewer();
  if (!viewer) redirect(`/${lang}/sign-in`);
  if (!viewer.admin) notFound();
  return viewer;
}
