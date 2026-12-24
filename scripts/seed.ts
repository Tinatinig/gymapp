// Loads the starter content into MongoDB.
// By default only missing items are added, so edits made in /admin are kept.
// `npm run seed -- --overwrite` resets the starter items to their original text.
import { MongoClient, type AnyBulkWriteOperation } from "mongodb";
import { pathToFileURL } from "node:url";
import { exercises } from "../src/content/exercises.ts";
import { mealPlans, recipes } from "../src/content/meals.ts";
import { programs, workouts } from "../src/content/workouts.ts";

type Doc = { _id: string };
export async function seed(uri: string, dbName = "nami", overwrite = false) {
  const client = await new MongoClient(uri).connect();
  try {
    const db = client.db(dbName);
    for (const [name, docs] of Object.entries({ exercises, workouts, programs, recipes, mealPlans }) as [string, Doc[]][]) {
      const ops: AnyBulkWriteOperation<Doc>[] = docs.map(({ _id, ...rest }) => ({
        updateOne: { filter: { _id }, update: overwrite ? { $set: rest } : { $setOnInsert: rest }, upsert: true },
      }));
      const r = await db.collection<Doc>(name).bulkWrite(ops);
      console.log(`${name}: ${r.upsertedCount} added, ${r.modifiedCount} reset`);
    }
    // Accounts: one per email, fast lookups, and expired sessions clean themselves up.
    await db.collection("user").createIndex({ email: 1 }, { unique: true });
    await db.collection("session").createIndex({ token: 1 }, { unique: true });
    await db.collection("session").createIndex({ userId: 1 });
    await db.collection("session").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    await db.collection("account").createIndex({ userId: 1 });
    await db.collection("rateLimit").createIndex({ key: 1 });
    console.log("indexes: ready");
  } finally {
    await client.close();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI in .env.local first.");
  await seed(process.env.MONGODB_URI, process.env.MONGODB_DB, process.argv.includes("--overwrite"));
}
