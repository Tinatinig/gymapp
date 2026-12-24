// Asks for the Atlas password, checks that it works, then saves the address to .env.local.
// Usage: npm run atlas -- 'mongodb+srv://user:<db_password>@host/'
import { readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { MongoClient } from "mongodb";
import { seed } from "./seed.ts";

const template = process.argv[2], file = process.argv[3] ?? ".env.local", MARK = "<db_password>";
if (!template?.includes(MARK)) throw new Error(`Pass the Atlas address with ${MARK} in it.`);

// Typed characters are not shown.
process.stdout.write("Atlas database password (hidden while you type), then Enter: ");
const rl = createInterface({ input: process.stdin, output: new Writable({ write: (_c, _e, done) => done() }), terminal: process.stdin.isTTY });
const password = await new Promise<string>((resolve) => { rl.once("line", resolve); rl.once("close", () => resolve("")); });
rl.close();
console.log();

if (!password.trim()) {
  console.error("No password entered, nothing was changed.");
  process.exit(1);
}
const uri = template.replace(MARK, () => encodeURIComponent(password.trim()));
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
try {
  await client.connect();
  await client.db().command({ ping: 1 });
} catch (e) {
  console.error(`Could not connect, nothing was changed: ${(e as Error).message}`);
  process.exit(1);
} finally {
  await client.close();
}
const env = readFileSync(file, "utf8");
if (!/^MONGODB_URI=.*$/m.test(env)) throw new Error(`MONGODB_URI is missing in ${file}`);
writeFileSync(file, env.replace(/^MONGODB_URI=.*$/m, () => `MONGODB_URI=${uri}`));
console.log(`Connected. Saved to ${file}. Loading content...`);
await seed(uri, /^MONGODB_DB=(.+)$/m.exec(env)?.[1]);
console.log("Done.");
