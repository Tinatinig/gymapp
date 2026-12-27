import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/ui";
import { CONTACT_EMAIL, legal, LEGAL_UPDATED } from "@/content/legal";
import { formatDate, translator } from "@/lib/i18n";
import { LEGAL } from "@/lib/legal-pages";
import type { Lang } from "@/lib/types";

/** Every page is built in advance, so there is nothing to show a placeholder for. */
export const instant = false;
export const generateStaticParams = () => LEGAL.map((doc) => ({ doc }));
const find = async (params: PageProps<"/[lang]/legal/[doc]">["params"]) => {
  const { lang, doc } = await params, name = LEGAL.find((d) => d === doc);
  return { lang: lang as Lang, name, page: name && legal[name][lang as Lang] };
};
export async function generateMetadata({ params }: PageProps<"/[lang]/legal/[doc]">): Promise<Metadata> {
  const { page } = await find(params);
  return page ? { title: page.title, description: page.intro } : {};
}
export default async function Page({ params }: PageProps<"/[lang]/legal/[doc]">) {
  const { lang, name, page } = await find(params);
  if (!page) notFound();
  const t = translator(lang);
  return (
    <article className="mx-auto max-w-2xl">
      <PageHead title={page.title} text={page.intro} />
      {name === "delete-account" && <Link className="btn mb-8" href={`/${lang}/settings`}>{t("openSettings")}</Link>}
      <div className="grid gap-7">{page.parts.map(([title, ...text]) => <section key={title}><h2 className="display text-xl">{title}</h2>{text.map((p) => <p key={p} className="mt-2">{p}</p>)}</section>)}
        {CONTACT_EMAIL && <section><h2 className="display text-xl">{t("contact")}</h2><p className="mt-2"><a className="text-rose underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p></section>}</div>
      <p className="mt-9 text-sm text-muted">{t("legalUpdated", { date: `${formatDate(LEGAL_UPDATED, lang)} ${LEGAL_UPDATED.slice(0, 4)}` })}</p>
    </article>
  );
}
