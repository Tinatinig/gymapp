import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { getOAuthState } from "better-auth/api";
import { customSession } from "better-auth/plugins";
import { adminRole } from "./admin-access";
import { db, personalCol, userStateCol } from "./db";
import { messagesCol } from "./messages";
import { canTry, hasAny, isMama, onTrial, planOf, type Mama, type Premium } from "./premium";
import { signupInfo } from "./signup";

const https = (host?: string) => (host ? `https://${host}` : undefined);

async function create() {
  if (!process.env.BETTER_AUTH_SECRET) throw new Error("BETTER_AUTH_SECRET is not set. See .env.example.");
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, BETTER_AUTH_URL, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_URL, VERCEL_BRANCH_URL } = process.env;
  return betterAuth({
    database: mongodbAdapter(await db()),
    baseURL: BETTER_AUTH_URL || https(VERCEL_PROJECT_PRODUCTION_URL) || "http://localhost:3000",
    // Preview deployments have their own addresses.
    trustedOrigins: [https(VERCEL_URL), https(VERCEL_BRANCH_URL)].filter((x) => x !== undefined),
    emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 },
    // A Google account is not joined to a password account with the same email: that email was never
    // verified, so someone else could have registered it first. Better Auth refuses this by default.
    socialProviders: GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET
      ? { google: { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET, prompt: "select_account" } } : {},
    account: { encryptOAuthTokens: true },
    // Serverless instances do not share memory, so attempts are counted in the database.
    rateLimit: { storage: "database" },
    // Tells the browser whether to show the admin link and premium parts. The server checks both again.
    plugins: [customSession(async ({ user, session }) => ({ user: { ...user, admin: adminRole(user as Parameters<typeof adminRole>[0], process.env.ADMIN_EMAIL), premium: hasAny(user as Premium & Mama), asked: !!(user as Premium).premiumRequestedAt, canTry: canTry(user as Premium), trial: onTrial(user as Premium),
      mama: isMama(user as Mama), mamaAsked: !!(user as Mama).mamaRequestedAt, canTryMama: canTry(planOf(user as Mama, "mama")), mamaTrial: onTrial(planOf(user as Mama, "mama")) }, session }))],
    databaseHooks: { user: { create: { before: async (user, ctx) => ({ data: { ...user, ...signupInfo(ctx?.headers, (await getOAuthState())?.arrival) } }) } } },
    user: {
      // For the admin page. Set by the server only, never by the browser.
      additionalFields: {
        signupCountry: { type: "string", required: false, input: false, returned: false },
        signupCity: { type: "string", required: false, input: false, returned: false },
        signupDevice: { type: "string", required: false, input: false, returned: false },
        signupSource: { type: "string", required: false, input: false, returned: false },
        // Set on the admin page by an owner. See admin-access.ts.
        adminSince: { type: "date", required: false, input: false },
        // Set on the admin page. See premium.ts.
        premiumSince: { type: "date", required: false, input: false },
        premiumUntil: { type: "date", required: false, input: false },
        premiumRequestedAt: { type: "date", required: false, input: false },
        trialSince: { type: "date", required: false, input: false },
        mamaSince: { type: "date", required: false, input: false },
        mamaUntil: { type: "date", required: false, input: false },
        mamaRequestedAt: { type: "date", required: false, input: false },
        mamaTrialSince: { type: "date", required: false, input: false },
      },
      deleteUser: {
        enabled: true,
        // Health data goes first: if this fails, the account stays and she can try again.
        beforeDelete: async (user) => {
          await (await personalCol()).deleteMany({ userId: user.id });
          await (await userStateCol()).deleteOne({ _id: user.id });
          await (await messagesCol()).deleteMany({ userId: user.id });
        },
      },
    },
  });
}

let instance: ReturnType<typeof create> | undefined;
export const getAuth = () => (instance ??= create().catch((e) => { instance = undefined; throw e; }));

export async function getUserId(headers: Headers) {
  return (await (await getAuth()).api.getSession({ headers }))?.user.id ?? null;
}
