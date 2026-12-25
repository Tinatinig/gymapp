import { notFound } from "next/navigation";
import { AdminForm } from "@/components/admin-form";
import { PageHead } from "@/components/ui";
import { withSpanish } from "@/content/es";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { isCollection, SCHEMA } from "@/lib/schema";
import type { L } from "@/lib/types";
type Doc = { _id: string; title?: L; name?: L };
export default async function Page({ params }: PageProps<"/admin/[collection]/[id]">) {
  await requireAdmin();
  const { collection, id: raw } = await params;
  const id = decodeURIComponent(raw);
  if (!isCollection(collection)) notFound();
  const d = await db(), isNew = id === "new";
  const doc = isNew ? null : await d.collection<Doc>(collection).findOne({ _id: id });
  if (!isNew && !doc) notFound();
  const options = Object.fromEntries(await Promise.all(["exercises", "workouts", "recipes"].map(async (c) => [c, (await d.collection<Doc>(c).find({}, { projection: { title: 1, name: 1 } }).toArray()).map((x) => [x._id, (x.title ?? x.name)!.en] as [string, string]).sort((a, b) => a[1].localeCompare(b[1]))])));
  return (
    <>
      <PageHead title={isNew ? `New: ${SCHEMA[collection].label.toLowerCase()}` : (doc!.title ?? doc!.name)!.en} back={`/admin/${collection}`} backLabel={SCHEMA[collection].label} />
      <AdminForm key={id} collection={collection} id={isNew ? null : id} initial={(doc ? withSpanish(doc) : {}) as Record<string, unknown>} options={options} />
    </>
  );
}
