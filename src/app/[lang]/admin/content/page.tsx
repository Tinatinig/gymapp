import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin-bits";
import { Icon, PageHead } from "@/components/ui";
import { adminViewer } from "@/lib/admin";
import { db } from "@/lib/db";
import { translator, type Key } from "@/lib/i18n";
import { SCHEMA } from "@/lib/schema";
import type { CollectionName, Lang } from "@/lib/types";

export const metadata: Metadata = { robots: { index: false } };
/** Always the current numbers, so nothing here can be prepared in advance. */
export const instant = false;
const LABEL: Record<CollectionName, Key> = { exercises: "exercises", workouts: "workouts", programs: "programs", recipes: "stRecipes", mealPlans: "stMealPlans" };

export default async function Page({ params }: PageProps<"/[lang]/admin/content">) {
  const lang = (await params).lang as Lang, t = translator(lang);
  await adminViewer(lang);
  const d = await db(), rows = await Promise.all((Object.keys(SCHEMA) as CollectionName[]).map(async (name) => ({ name, n: await d.collection(name).countDocuments() })));
  return (
    <>
      <AdminNav lang={lang} on="content" />
      <PageHead title={t("aContent")} text={t("stContentText")} />
      <ul className="card divide-y divide-line py-1!">{rows.map(({ name, n }) => (
        <li key={name}><Link href={`/admin/${name}`} className="flex min-h-14 items-center gap-3 py-2 font-semibold hover:text-rose"><span className="flex-1">{t(LABEL[name])}</span><span className="font-normal text-muted tabular-nums">{n}</span><Icon name="forward" size={18} /></Link></li>))}</ul>
    </>
  );
}
