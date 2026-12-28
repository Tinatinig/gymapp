import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { AdminShell, Filters } from "@/components/admin-bits";
import { Icon } from "@/components/ui";
import { adminViewer } from "@/lib/admin";
import { db } from "@/lib/db";
import { LANGS, translator, type Key } from "@/lib/i18n";
import { SCHEMA } from "@/lib/schema";
import type { CollectionName, L, Lang } from "@/lib/types";

export const metadata: Metadata = { robots: { index: false } };
/** Always the current items, so nothing here can be prepared in advance. */
export const instant = false;
const LABEL: Record<CollectionName, Key> = { exercises: "exercises", workouts: "workouts", programs: "programs", recipes: "stRecipes", mealPlans: "stMealPlans" };
const NAMES = Object.keys(SCHEMA) as CollectionName[];

export default async function Page({ params, searchParams }: PageProps<"/[lang]/admin/content">) {
  const lang = (await params).lang as Lang, t = translator(lang);
  await adminViewer(lang);
  const p = await searchParams, on = NAMES.find((n) => n === p.c) ?? "exercises", q = typeof p.q === "string" ? p.q.trim() : "";
  const d = await db(), [counts, docs] = await Promise.all([
    Promise.all(NAMES.map((n) => d.collection(n).countDocuments())),
    d.collection<{ _id: string; title?: L; name?: L; premium?: boolean }>(on).find({}, { projection: { title: 1, name: 1, premium: 1 } }).toArray(),
  ]);
  // Items saved before Spanish was added have no Spanish name.
  const rows = docs.map((x) => { const name = (x.title ?? x.name)!; return { id: x._id, premium: x.premium, name: name[lang] || name.en, others: LANGS.filter((l) => l !== lang && name[l]).map((l) => name[l]) }; })
    .filter((x) => !q || [x.name, ...x.others].some((n) => n.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => a.name.localeCompare(b.name, lang));
  const paid = SCHEMA[on].fields.some((f) => f.key === "premium");
  return (
    <AdminShell on="content" title={t("aContent")} text={t("stContentText")}>
      <div className="panel overflow-hidden">
        <Filters label={t("aContent")} items={NAMES.map((n, i) => ({ key: n, label: t(LABEL[n]), n: counts[i], href: `/${lang}/admin/content?c=${n}`, on: n === on }))} />
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-3">
          <Form action={`/${lang}/admin/content`} className="flex min-w-0 flex-1 items-center gap-2"><input type="hidden" name="c" value={on} /><input key={`${on} ${q}`} className="input min-w-0 flex-1 sm:max-w-sm" type="search" name="q" defaultValue={q} placeholder={t("aFindName")} aria-label={t("aFindName")} /><button className="btn-quiet"><Icon name="search" size={18} /><span className="max-sm:sr-only">{t("aSearch")}</span></button></Form>
          <Link href={`/admin/${on}/new`} className="btn"><Icon name="plus" size={18} />{t("aAdd")}</Link>
        </div>
        {rows.length ? <table className="data-table stack">
          <thead><tr><th scope="col">{t("aName")}</th><th scope="col">{t("aOthers")}</th>{paid && <th scope="col">{t("aPlan")}</th>}</tr></thead>
          <tbody>{rows.map((x) => (
            <tr key={x.id}><td className="wide"><Link href={`/admin/${on}/${encodeURIComponent(x.id)}`} className="inline-flex min-h-8 items-center font-semibold hover:text-rose hover:underline">{x.name}</Link></td>
              <td data-label={t("aOthers")} className={`text-muted ${paid ? "" : "wide"}`}>{x.others.join(" / ")}</td>{paid && <td data-label={t("aPlan")}>{x.premium ? <span className="tag">{t("premium")}</span> : t("aFree")}</td>}</tr>))}</tbody></table> : <p className="px-5 py-12 text-center text-muted">{t("aNoItems")}</p>}
      </div>
    </AdminShell>
  );
}
