import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getAuth } from "./auth";

export const getViewer = cache(async () => (await (await getAuth()).api.getSession({ headers: await headers() }))?.user ?? null);
export async function requireAdmin() { if (!(await getViewer())?.admin) redirect("/admin"); }
