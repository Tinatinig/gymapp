import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/ui";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { isCollection, SCHEMA } from "@/lib/schema";
import type { L } from "@/lib/types";
export default async function Page({ params }: PageProps<"/admin/[collection]">) {
  await requireAdmin();
  const { collection } = await params;
  if (!isCollection(collection)) notFound();
  const docs = await (await db()).collection<{ _id: string; title?: L; name?: L; premium?: boolean }>(collection).find({}, { projection: { title: 1, name: 1, premium: 1 } }).sort({ _id: 1 }).toArray();
  return (
    <>
      <PageHead title={SCHEMA[collection].label} back="/admin" backLabel="Content" />
      <Link className="btn mb-5" href={`/admin/${collection}/new`}>Add new</Link>
      <ul className="card divide-y divide-line py-1!">{docs.map((d) => { const n = d.title ?? d.name; return <li key={d._id}><Link href={`/admin/${collection}/${encodeURIComponent(d._id)}`} className="flex min-h-12 items-center justify-between gap-4 py-2 hover:text-rose"><span>{n?.en}<span className="block text-sm text-muted">{n?.ka}</span></span>{d.premium && <span className="tag">Premium</span>}</Link></li>; })}</ul>
    </>
  );
}
