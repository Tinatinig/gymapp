import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLang } from "@/lib/i18n";
/** The admin page is part of the site, in each language. */
export default async function Page() {
  const lang = (await cookies()).get("lang")?.value ?? "";
  redirect(`/${isLang(lang) ? lang : "en"}/admin`);
}
