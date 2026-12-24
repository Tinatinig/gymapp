import Link from "next/link";
import { Icon, PageHead } from "@/components/ui";
import { isLocked, listPrograms } from "@/lib/content";
import { translator } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
export default async function Page({ params }: PageProps<"/[lang]/programs">) {
  const lang = (await params).lang as Lang, t = translator(lang);
  const programs = (await listPrograms()).sort((a, b) => +a.premium - +b.premium);
  return (
    <>
      <PageHead title={t("programs")} text={t("programsText")} back={`/${lang}/workouts`} backLabel={t("workouts")} />
      <div className="grid gap-4 sm:grid-cols-2">
        {programs.map((p) => (
          <Link key={p._id} href={`/${lang}/programs/${p._id}`} className="card flex flex-col gap-2 hover:bg-blush/50">
            <span className="flex items-center justify-between"><span className="tag">{t(p.type)}</span>{isLocked(p) && <span className="flex items-center gap-1 text-sm text-muted"><Icon name="lock" size={16} />{t("premium")}</span>}</span>
            <span className="display text-xl">{p.title[lang]}</span><span className="text-sm text-muted">{p.summary[lang]}</span>
            <span className="mt-auto pt-2 text-sm text-muted">{p.weeks} {t("weeks")}, {t("perWeek", { n: p.week.length })}, {t(p.level)}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
