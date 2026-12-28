"use client";
/* Cloudinary already makes the right size. */
/* eslint-disable @next/next/no-img-element */
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deletePhoto } from "@/app/[lang]/admin/actions";
import { useApp } from "./context";
import { Sheet } from "./sheet";
import type { Key } from "@/lib/i18n";
import { PHOTO_MAX, PHOTO_TYPES } from "@/lib/photo-file";

/** Nothing when the photo is saved, otherwise the reason. The server checks everything again. */
async function send(file: File): Promise<Key | null> {
  if (file.size > PHOTO_MAX) return "aPhotoBig";
  const { ok, status } = await fetch("/api/photos", { method: "POST", body: file });
  return ok ? null : status === 413 ? "aPhotoBig" : status === 415 ? "aPhotoType" : status === 429 ? "aPhotoLimit" : "ctFailed";
}

export function PhotoUpload() {
  const { t } = useApp(), router = useRouter(), input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState<string[]>([]);
  async function upload(files: File[]) {
    if (!files.length) return;
    setBusy(true); setFailed([]);
    // One at a time, so a phone connection is not split between many large photos.
    for (const f of files) {
      const why = await send(f).catch((e): Key => { console.error(e); return "ctFailed"; });
      if (why) setFailed((l) => [...l, `${f.name}: ${t(why)}`]);
      if (why === "aPhotoLimit") break;
    }
    setBusy(false);
    router.refresh();
  }
  return (
    <div className="mb-5">
      <input ref={input} type="file" accept={PHOTO_TYPES} multiple hidden onChange={(e) => { const files = [...e.target.files!]; e.target.value = ""; void upload(files); }} />
      <button type="button" className="btn" disabled={busy} onClick={() => input.current!.click()}>{t(busy ? "aUploading" : "aUpload")}</button>
      <p className="mt-2 text-sm text-muted">{t("aPhotoRules")}</p>
      <ul role="alert" className="mt-3 text-sm font-semibold text-rose-deep wrap-anywhere empty:hidden">{failed.map((f, i) => <li key={i}>{f}</li>)}</ul>
    </div>
  );
}

/** A small photo that opens large on the same page. */
export function PhotoView({ thumb, url }: { thumb: string; url: string }) {
  const { t } = useApp(), [open, setOpen] = useState(false);
  return <>
    <button type="button" className="block w-full" aria-label={t("aOpen")} onClick={() => setOpen(true)}><img src={thumb} alt="" loading="lazy" className="aspect-4/3 w-full rounded-2xl bg-blush object-cover" /></button>
    {open && <Sheet labelledBy="photo-h" className="max-w-5xl!" onClose={() => setOpen(false)}><h2 id="photo-h" className="sr-only">{t("aPhotos")}</h2><img src={url} alt="" className="mx-auto max-h-[85dvh] min-h-40 object-contain" /></Sheet>}
  </>;
}

export function PhotoActions({ id, url }: { id: string; url: string }) {
  const { t } = useApp();
  const [busy, setBusy] = useState(false), [copied, setCopied] = useState(false), [error, setError] = useState<Key | null>(null);
  async function copy() {
    try { await navigator.clipboard.writeText(url); setCopied(true); setError(null); } catch { setError("ctFailed"); }
  }
  async function remove() {
    if (!confirm(t("aPhotoSure"))) return;
    setBusy(true); setError(null);
    const r = await deletePhoto(id).catch((e) => { console.error(e); return "failed" as const; });
    if (r !== "ok") setError(r === "used" ? "aPhotoUsed" : "ctFailed");
    setBusy(false);
  }
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
      <button type="button" className="btn-quiet" onClick={copy}>{t(copied ? "aCopied" : "aCopy")}</button>
      <button type="button" className="min-h-11 px-2 text-sm font-semibold text-rose-deep" disabled={busy} onClick={remove}>{t("remove")}</button>
      <span role="alert" className="w-full text-sm font-semibold text-rose-deep empty:hidden">{error && t(error)}</span>
    </div>
  );
}
