import { fail, noStore } from "@/lib/api";
import { dishesFor, hasPremium } from "@/lib/content";

/** Every recipe in full, for Premium only. The Meals page itself is the same for everyone. */
export async function GET() {
  if (!(await hasPremium())) return fail("locked");
  return Response.json(await dishesFor(true), { headers: noStore });
}
