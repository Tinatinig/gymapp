import Link from "next/link";
import { LoginForm } from "@/components/admin-form";
import { PageHead } from "@/components/ui";
import { isAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { SCHEMA } from "@/lib/schema";
import { logoutAction } from "./actions";
export default async function Page() {
  if (!(await isAdmin())) return <LoginForm />;
  const d = await db();
  const rows = await Promise.all(Object.entries(SCHEMA).map(async ([k, s]) => [k, s.label, await d.collection(k).countDocuments()] as const));
  return (
    <>
      <PageHead title="Content" text="Add and edit what people see in the app. Changes are live as soon as you save." />
      <ul className="grid gap-3 sm:grid-cols-2">{rows.map(([k, label, n]) => <li key={k}><Link href={`/admin/${k}`} className="card flex items-center justify-between hover:bg-blush/50"><span className="font-semibold">{label}</span><span className="text-muted">{n}</span></Link></li>)}</ul>
      <form action={logoutAction} className="mt-8"><button className="btn-quiet">Sign out</button></form>
    </>
  );
}
