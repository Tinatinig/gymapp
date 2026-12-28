import Link from "next/link";
import { translator, type Key } from "@/lib/i18n";
import { countOpen } from "@/lib/messages";
import type { Lang } from "@/lib/types";

const SECTIONS = { overview: ["", "aOverview"], traffic: ["/traffic", "aTraffic"], stats: ["/stats", "aStats"], users: ["/users", "aUsers"], messages: ["/messages", "aMessages"], photos: ["/photos", "aPhotos"], content: ["/content", "aContent"] } as const satisfies Record<string, [string, Key]>;

/** The sections of the admin panel, at the top of each of its pages. */
export async function AdminNav({ lang, on }: { lang: Lang; on: keyof typeof SECTIONS }) {
  const t = translator(lang), open = await countOpen();
  return (
    <nav aria-label={t("aSections")} className="mb-7"><ul className="flex flex-wrap gap-2">
      {Object.entries(SECTIONS).map(([key, [href, label]]) => <li key={key}><Link href={`/${lang}/admin${href}`} aria-current={key === on ? "page" : undefined} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold ${key === on ? "border-rose bg-rose text-on" : "border-line bg-card hover:border-muted"}`}>
        {t(label)}{key === "messages" && open > 0 && <span className={`rounded-full px-2 tabular-nums ${key === on ? "bg-on text-rose" : "bg-rose text-on"}`}>{open}</span>}</Link></li>)}
    </ul></nav>
  );
}

export const Tiles = ({ items }: { items: { label: string; value: string | number; hint?: string; href?: string }[] }) => (
  <dl className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3">{items.map((i) => (
    <div key={i.label} className="card relative flex min-w-0 flex-col p-4! sm:p-5!">
      <dt className="text-sm text-muted">{i.href ? <Link href={i.href} className="after:absolute after:inset-0 after:rounded-[1.75rem] hover:text-ink hover:underline">{i.label}</Link> : i.label}</dt>
      <dd className="mt-auto pt-1"><span className="display block text-3xl tabular-nums">{i.value}</span>{i.hint && <span className="block text-sm text-muted">{i.hint}</span>}</dd>
    </div>))}</dl>
);

/** The biggest ten, with a bar behind each name. */
export function TopList({ title, items, empty }: { title: string; items: { name: string; n: number }[]; empty: string }) {
  const most = Math.max(1, ...items.map((i) => i.n));
  return (
    <section className="card min-w-0 p-5!"><h2 className="mb-3 font-semibold">{title}</h2>
      {items.length ? <ol className="grid gap-1.5">{items.slice(0, 10).map((i) => (
        <li key={i.name} className="relative isolate flex min-h-9 items-center justify-between gap-3 px-3 py-1 text-sm"><span aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 rounded-lg bg-blush" style={{ width: `${(i.n / most) * 100}%` }} /><span className="min-w-0 wrap-anywhere">{i.name}</span><span className="font-semibold tabular-nums">{i.n}</span></li>))}</ol> : <p className="text-sm text-muted">{empty}</p>}
    </section>
  );
}
