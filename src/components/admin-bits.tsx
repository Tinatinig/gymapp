import Link from "next/link";
import type { ReactNode } from "react";
import { countOpen } from "@/lib/messages";
import { AdminLinks, type Section } from "./admin-links";
import { Icon } from "./ui";

/** The frame of every admin page. `data-admin` makes the page wide and hides what belongs to the app: see globals.css. */
export async function AdminShell({ on, title, text, aside, children }: { on: Section; title: string; text?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div data-admin className="lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-8">
      <AdminLinks on={on} open={await countOpen()} />
      <div className="min-w-0">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3"><div className="min-w-0"><h1 className="text-[1.75rem] leading-tight font-bold wrap-anywhere">{title}</h1>{text && <p className="mt-1 max-w-2xl text-muted">{text}</p>}</div>{aside}</header>
        {children}
      </div>
    </div>
  );
}

export const Panel = ({ title, aside, className = "", children }: { title?: string; aside?: ReactNode; className?: string; children: ReactNode }) => (
  <section className={`panel min-w-0 p-4 sm:p-5 ${className}`}>{title && <div className="mb-3 flex items-center justify-between gap-4"><h2 className="font-semibold">{title}</h2>{aside}</div>}{children}</section>
);

/** Plain numbers side by side in one panel. */
export const Figures = ({ items }: { items: { label: string; value: string | number; hint?: string }[] }) => (
  <dl className="panel mb-5 grid grid-cols-2 gap-px overflow-hidden bg-line! md:grid-cols-3">{items.map((i) => (
    <div key={i.label} className="flex min-w-0 flex-col bg-card p-4 sm:px-5"><dt className="text-sm text-muted">{i.label}</dt><dd className="mt-auto pt-1"><span className="text-2xl font-semibold tabular-nums">{i.value}</span>{i.hint && <span className="block text-sm text-muted">{i.hint}</span>}</dd></div>))}</dl>
);

/** The biggest ten, with a bar behind each name. */
export function TopList({ title, items, empty }: { title: string; items: { name: string; n: number }[]; empty: string }) {
  const most = Math.max(1, ...items.map((i) => i.n));
  return (
    <Panel title={title}>
      {items.length ? <ol className="grid gap-1">{items.slice(0, 10).map((i) => (
        <li key={i.name} className="relative isolate flex min-h-9 items-center justify-between gap-3 px-3 py-1 text-sm"><span aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 rounded-md bg-blush" style={{ width: `${(i.n / most) * 100}%` }} /><span className="min-w-0 wrap-anywhere">{i.name}</span><span className="font-semibold tabular-nums">{i.n}</span></li>))}</ol> : <p className="text-sm text-muted">{empty}</p>}
    </Panel>
  );
}

/** Tabs that filter a table. */
export const Filters = ({ label, items }: { label: string; items: { key: string; label: string; n: number; href: string; on: boolean }[] }) => (
  <nav aria-label={label} className="flex overflow-x-auto border-b border-line px-1 [scrollbar-width:none]">
    {items.map((i) => <Link key={i.key} href={i.href} aria-current={i.on ? "page" : undefined} className={`-mb-px flex min-h-12 items-center gap-2 border-b-2 px-3 whitespace-nowrap ${i.on ? "border-rose font-semibold text-rose" : "border-transparent text-muted hover:text-ink"}`}>{i.label}<span className="text-sm tabular-nums">{i.n}</span></Link>)}
  </nav>
);

/** A column head that sorts the table. */
export const SortHead = ({ label, href, on, up }: { label: string; href: string; on: boolean; up: boolean }) => (
  <th scope="col" aria-sort={on ? (up ? "ascending" : "descending") : undefined}><Link href={href} scroll={false} className={`inline-flex min-h-11 items-center gap-1 hover:text-ink ${on ? "font-semibold text-ink" : ""}`}>{label}<span className={`transition-transform ${on ? "" : "opacity-35"} ${on && up ? "rotate-180" : ""}`}><Icon name="down" size={15} /></span></Link></th>
);
