import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PhotoActions, PhotoUpload, PhotoView } from "@/components/photos";
import { PageHead } from "@/components/ui";
import { getViewer } from "@/lib/admin";
import { listPhotos } from "@/lib/cloudinary";
import { photosCol } from "@/lib/db";
import { translator } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export const metadata: Metadata = { robots: { index: false } };
/** Always the current photos, so nothing here can be prepared in advance. */
export const instant = false;

export default async function Page({ params }: PageProps<"/[lang]/admin/photos">) {
  const lang = (await params).lang as Lang, t = translator(lang), viewer = await getViewer();
  if (!viewer) redirect(`/${lang}/sign-in`);
  if (!viewer.admin) notFound();
  const photos = await listPhotos();
  // Saved here and not in the upload, so older photos and any missed ones are added too.
  if (photos?.length) await (await photosCol()).bulkWrite(photos.map(({ id, url, createdAt }) => ({ updateOne: { filter: { _id: id }, update: { $set: { url, createdAt } }, upsert: true } })), { ordered: false });
  return (
    <>
      <PageHead title={t("aPhotos")} text={t("aPhotosText")} back={`/${lang}/admin`} backLabel={t("aUsers")} />
      {photos && <PhotoUpload />}
      {photos?.length ? <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{photos.map((p) => (
        <li key={p.id} className="card p-3!">
          <PhotoView thumb={p.thumb} url={p.url} />
          <PhotoActions id={p.id} url={p.url} />
        </li>))}</ul> : <p className="card py-10! text-center text-muted">{t(photos ? "aNoPhotos" : "aPhotosOff")}</p>}
    </>
  );
}
