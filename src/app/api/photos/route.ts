import { getViewer } from "@/lib/admin";
import { fail, noStore, sameOrigin } from "@/lib/api";
import { signed } from "@/lib/cloudinary";
import { db } from "@/lib/db";
import { isPhotoFile, PHOTO_MAX } from "@/lib/photo-file";

const WINDOW = 10 * 60_000, LIMIT = 30;
/** False when this admin already sent enough files in the last 10 minutes. Refused files count too. */
async function mayUpload(userId: string) {
  const all = (await db()).collection<{ _id: string; userId: string; at: Date }>("photoUploads"), _id = crypto.randomUUID(), at = new Date(), since = new Date(at.getTime() - WINDOW);
  await all.deleteMany({ at: { $lt: since } });
  // Counted after inserting, so parallel requests cannot pass the limit together.
  await all.insertOne({ _id, userId, at });
  if ((await all.countDocuments({ userId, at: { $gte: since } })) <= LIMIT) return true;
  await all.deleteOne({ _id });
  return false;
}

/** Takes one photo from an admin as the request body, checks it and saves it in Cloudinary as WebP. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("invalid");
  const viewer = await getViewer();
  if (!viewer) return fail("signIn");
  if (!viewer.admin) return fail("locked");
  if (!(await mayUpload(viewer.id))) return fail("limit");
  if (Number(req.headers.get("content-length")) > PHOTO_MAX) return fail("invalid", 413);
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.length > PHOTO_MAX) return fail("invalid", 413);
  if (!isPhotoFile(bytes)) return fail("invalid", 415);
  // Cloudinary draws the photo again as WebP, so anything hidden in the file, also its GPS place, is not kept.
  const to = signed("upload", { public_id: `fitwomen/${crypto.randomUUID()}`, allowed_formats: "jpg,png,webp,avif,heic", format: "webp", transformation: "q_auto:best" });
  if (!to) return fail("failed");
  const body = new FormData();
  for (const [k, v] of Object.entries(to.fields)) body.append(k, v);
  body.append("file", new Blob([bytes]), "photo");
  const r = await fetch(to.url, { method: "POST", body }).catch((e) => { console.error("Cloudinary upload failed", e); return null; });
  if (r?.ok) return Response.json({ ok: true }, { headers: noStore });
  if (r) console.error("Cloudinary upload failed", r.status, r.headers.get("x-cld-error"));
  // 400: it starts like a photo, but cannot be opened as one.
  return r?.status === 400 ? fail("invalid", 415) : fail("failed");
}
