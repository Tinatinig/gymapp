import { Icon, PageHead } from "@/components/ui";
import { translator } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
export default async function Page({ params }: PageProps<"/[lang]/premium">) {
  const t = translator((await params).lang as Lang);
  return (
    <div className="mx-auto max-w-xl">
      <PageHead title={t("premiumTitle")} text={t("premiumText")} />
      <ul className="card grid gap-4">{(["pf1", "pf2", "pf3", "pf4"] as const).map((k) => <li key={k} className="flex items-center gap-3"><span className="text-sage-deep"><Icon name="check" /></span>{t(k)}</li>)}</ul>
      <p className="mt-5 text-muted">{t("freeStays")}</p>
    </div>
  );
}
