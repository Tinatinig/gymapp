import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { db, userStateCol } from "./db";

const https = (host?: string) => (host ? `https://${host}` : undefined);

async function create() {
  if (!process.env.BETTER_AUTH_SECRET) throw new Error("BETTER_AUTH_SECRET is not set. See .env.example.");
  const { BETTER_AUTH_URL, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_URL, VERCEL_BRANCH_URL } = process.env;
  return betterAuth({
    database: mongodbAdapter(await db()),
    baseURL: BETTER_AUTH_URL || https(VERCEL_PROJECT_PRODUCTION_URL) || "http://localhost:3000",
    // Preview deployments have their own addresses.
    trustedOrigins: [https(VERCEL_URL), https(VERCEL_BRANCH_URL)].filter((x) => x !== undefined),
    emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 },
    // Serverless instances do not share memory, so attempts are counted in the database.
    rateLimit: { storage: "database" },
    user: {
      deleteUser: {
        enabled: true,
        // Health data goes first: if this fails, the account stays and she can try again.
        beforeDelete: async (user) => { await (await userStateCol()).deleteOne({ _id: user.id }); },
      },
    },
  });
}

let instance: ReturnType<typeof create> | undefined;
export const getAuth = () => (instance ??= create().catch((e) => { instance = undefined; throw e; }));

export async function getUserId(headers: Headers) {
  return (await (await getAuth()).api.getSession({ headers }))?.user.id ?? null;
}
