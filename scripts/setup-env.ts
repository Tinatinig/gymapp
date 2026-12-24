// Creates .env.local with fresh secrets for local development. Never overwrites an existing file.
import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { generateVAPIDKeys } from "web-push";

if (existsSync(".env.local")) {
  console.log(".env.local already exists, leaving it alone.");
} else {
  const keys = generateVAPIDKeys();
  const secret = () => randomBytes(24).toString("base64url");
  writeFileSync(".env.local", [
    "MONGODB_URI=mongodb://127.0.0.1:27027", "MONGODB_DB=nami",
    `ADMIN_PASSWORD=${secret()}`, `CRON_SECRET=${secret()}`, `BETTER_AUTH_SECRET=${secret()}`,
    `NEXT_PUBLIC_VAPID_PUBLIC_KEY=${keys.publicKey}`, `VAPID_PRIVATE_KEY=${keys.privateKey}`,
    "VAPID_SUBJECT=https://example.com", "PREMIUM_UNLOCKED=false", "",
  ].join("\n"), { mode: 0o600 });
  console.log("Created .env.local");
}
