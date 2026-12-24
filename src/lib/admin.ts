import "server-only";
import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "./db";
import { safeEqual } from "./push-server";

const COOKIE = "admin", HOURS = 12, MAX_FAILS = 10, WINDOW = 15 * 60_000;
// Signed with the password itself, so changing the password signs everyone out.
const sign = (exp: string) => createHmac("sha256", `admin:${process.env.ADMIN_PASSWORD}:${process.env.CRON_SECRET}`).update(exp).digest("hex");

export async function isAdmin() {
  await connection();
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return !!process.env.ADMIN_PASSWORD && !!sig && Number(exp) > Date.now() && safeEqual(sig, sign(exp));
}
export async function requireAdmin() { if (!(await isAdmin())) redirect("/admin"); }

export async function login(password: string): Promise<string | null> {
  if (!process.env.ADMIN_PASSWORD) return "ADMIN_PASSWORD is not set on the server.";
  const fails = (await db()).collection<{ at: Date }>("adminFails");
  if ((await fails.countDocuments({ at: { $gt: new Date(Date.now() - WINDOW) } })) >= MAX_FAILS) return "Too many attempts. Try again in 15 minutes.";
  if (!safeEqual(password, process.env.ADMIN_PASSWORD)) { await fails.insertOne({ at: new Date() }); return "Wrong password."; }
  await fails.deleteMany({});
  const exp = String(Date.now() + HOURS * 3_600_000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/admin", maxAge: HOURS * 3600 });
  return null;
}
export async function logout() { (await cookies()).set(COOKIE, "", { path: "/admin", maxAge: 0 }); }
