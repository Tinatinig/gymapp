import { createHash } from "node:crypto";

const config = () => ({ cloud: process.env.CLOUDINARY_CLOUD_NAME, key: process.env.CLOUDINARY_API_KEY, secret: process.env.CLOUDINARY_API_SECRET });
/** Only photos made by this site. The account may hold other files. */
export const isPhotoId = (id: unknown): id is string => typeof id === "string" && /^fitwomen\/[0-9a-f-]{36}$/.test(id);

/** Cloudinary's signature: the parameters in alphabetical order, then the secret. */
export const sign = (params: Record<string, string>, secret: string) =>
  createHash("sha1").update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&") + secret).digest("hex");

/** An address and form fields that work for one request, for an hour. The secret stays on the server. */
export function signed(action: "upload" | "destroy", params: Record<string, string>) {
  const { cloud, key, secret } = config();
  if (!cloud || !key || !secret) return null;
  const all = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };
  return { url: `https://api.cloudinary.com/v1_1/${cloud}/image/${action}`, fields: { ...all, api_key: key, signature: sign(all, secret) } };
}

export type Photo = { id: string; thumb: string; url: string; createdAt: Date };
/** Newest first, or null when Cloudinary is not set up or does not answer. */
export async function listPhotos(): Promise<Photo[] | null> {
  const { cloud, key, secret } = config();
  if (!cloud || !key || !secret) return null;
  // shortcut: shows at most 500 photos, follow next_cursor when there are more
  const r = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/resources/image/upload?prefix=fitwomen/&max_results=500`, {
    headers: { Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}` }, cache: "no-store",
  }).catch((e) => { console.error("Cloudinary list failed", e); return null; });
  if (!r?.ok) { if (r) console.error("Cloudinary list failed", r.status); return null; }
  const { resources } = (await r.json()) as { resources: { public_id: string; created_at: string }[] };
  const at = `https://res.cloudinary.com/${cloud}/image/upload`;
  return resources.sort((a, b) => b.created_at.localeCompare(a.created_at)).map(({ public_id: id, created_at }) => ({ id, thumb: `${at}/c_fill,w_480,h_360,q_auto/${id}.webp`, url: `${at}/${id}.webp`, createdAt: new Date(created_at) }));
}
