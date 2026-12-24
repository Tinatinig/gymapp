import Link from "next/link";
import { Cover } from "@/components/media";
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
          <Link key={p._id} href={`/${lang}/programs/${p._id}`} className="group overflow-hidden rounded-3xl bg-card">
            <span className="relative block"><Cover name={p.type} className="h-44" />{isLocked(p) && <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-sm"><Icon name="lock" size={16} />{t("premium")}</span>}</span>
            <span className="flex flex-col gap-1 p-5">
            <span className="display text-xl">{p.title[lang]}</span><span className="text-sm text-muted">{p.summary[lang]}</span>
            <span className="pt-2 text-sm font-medium">{p.weeks} {t("weeks")}, {t("perWeek", { n: p.week.length })}, {t(p.level).toLowerCase()}</span></span>
          </Link>
        ))}
      </div>
    </>
  );
}
