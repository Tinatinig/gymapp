"use client";
import { hasData, mergeStates, parseState, toSaved, type SavedState } from "./state";
import { clearAll, read, readSync, replaceState, writeSync } from "./store";

type Remote = { userId: string; rev: number; state: SavedState | null };

async function call(init?: RequestInit) {
  const r = await fetch("/api/state", { cache: "no-store", ...init });
  if (!r.ok && r.status !== 409) throw new Error(`sync ${r.status}`);
  return { conflict: r.status === 409, body: await r.json() };
}

/** Sends local changes until the account accepts them, merging when another device saved first. */
async function save(userId: string) {
  for (let i = 0; i < 5; i++) {
    const meta = readSync();
    if (meta?.userId !== userId || !meta.dirty) return;
    const sent = read();
    const { conflict, body } = await call({ method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ userId, rev: meta.rev, state: toSaved(sent) }) });
    if (readSync()?.userId !== userId) return; // signed out meanwhile
    if (conflict) {
      const remote = body as Remote;
      replaceState(mergeStates(toSaved(read()), parseState(remote.state)));
      writeSync({ userId, rev: remote.rev, dirty: true });
    } else writeSync({ userId, rev: body.rev, dirty: read() !== sent });
  }
  if (readSync()?.dirty) throw new Error("sync did not settle");
}

async function run(userId: string) {
  const owner = readSync()?.userId;
  // Never mix two people's data on a shared device.
  if (owner && owner !== userId) clearAll();
  if (!readSync()?.dirty) {
    const remote = (await call()).body as Remote;
    if (remote.userId !== userId) return;
    const meta = readSync(), state = remote.state && parseState(remote.state);
    if (!meta) {
      // First sign-in here: keep what was entered before, but the account's own answers win.
      const local = read(), dirty = hasData(local);
      if (state) replaceState(dirty ? mergeStates(state, toSaved(local)) : state);
      writeSync({ userId, rev: remote.rev, dirty });
    } else if (!meta.dirty && state && remote.rev > meta.rev) {
      replaceState(state);
      writeSync({ userId, rev: remote.rev, dirty: false });
    }
  }
  await save(userId);
}

// One at a time; a request during a run starts another right after it.
let queue: Promise<void> = Promise.resolve();
export const syncNow = (userId: string) => (queue = queue.catch(() => {}).then(() => run(userId)));
