// A local MongoDB for development: no install or Atlas account needed.
// Data is kept in .mongo/ between runs.
import { mkdirSync } from "node:fs";
import { MongoMemoryServer } from "mongodb-memory-server";
import { seed } from "./seed.ts";

mkdirSync(".mongo", { recursive: true });
const server = await MongoMemoryServer.create({ instance: { port: 27027, dbPath: ".mongo", storageEngine: "wiredTiger" } });
await seed("mongodb://127.0.0.1:27027");
console.log("MongoDB ready on mongodb://127.0.0.1:27027");
for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, async () => { await server.stop({ doCleanup: false }); process.exit(0); });
