import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLang } from "@/lib/i18n";
/** The list of items is part of the panel, in each language. */
export default async function Page({ params }: PageProps<"/admin/[collection]">) {
  const lang = (await cookies()).get("lang")?.value ?? "";
  redirect(`/${isLang(lang) ? lang : "en"}/admin/content?c=${encodeURIComponent((await params).collection)}`);
}
