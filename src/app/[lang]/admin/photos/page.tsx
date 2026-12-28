import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PhotoActions, PhotoUpload } from "@/components/photos";
import { PageHead } from "@/components/ui";
import { getViewer } from "@/lib/admin";
import { listPhotos } from "@/lib/cloudinary";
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
  return (
    <>
      <PageHead title={t("aPhotos")} text={t("aPhotosText")} back={`/${lang}/admin`} backLabel={t("aUsers")} />
      {photos && <PhotoUpload />}
      {photos?.length ? <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{photos.map((p) => (
        <li key={p.id} className="card p-3!">
          {/* Cloudinary already makes the right size. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <a href={p.url} target="_blank" rel="noreferrer" aria-label={t("aPhotos")}><img src={p.thumb} alt="" loading="lazy" className="aspect-4/3 w-full rounded-2xl bg-blush object-cover" /></a>
          <PhotoActions id={p.id} url={p.url} />
        </li>))}</ul> : <p className="card py-10! text-center text-muted">{t(photos ? "aNoPhotos" : "aPhotosOff")}</p>}
    </>
  );
}
