"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Key } from "@/lib/i18n";
import { useApp } from "./context";
import { Icon } from "./ui";

const SECTIONS = [["overview", "", "aOverview", "grid"], ["traffic", "/traffic", "aTraffic", "progress"], ["stats", "/stats", "aStats", "bars"], ["users", "/users", "aUsers", "account"], ["messages", "/messages", "aMessages", "mail"], ["photos", "/photos", "aPhotos", "photo"], ["content", "/content", "aContent", "list"]] as const satisfies readonly (readonly [string, string, Key, Parameters<typeof Icon>[0]["name"]])[];
export type Section = (typeof SECTIONS)[number][0];

/** The sections of the panel: a column on wide screens, a row that scrolls sideways on smaller ones. */
export function AdminLinks({ on, open }: { on: Section; open: number }) {
  const { lang, t } = useApp(), row = useRef<HTMLUListElement>(null);
  // On a phone the open section can lie outside the row.
  useEffect(() => { const el = row.current, here = el?.querySelector<HTMLElement>("[aria-current]"); if (el && here) el.scrollLeft = here.offsetLeft - (el.clientWidth - here.offsetWidth) / 2; }, [on]);
  return (
    <nav aria-label={t("aSections")} className="min-w-0 max-lg:-mx-4 max-lg:mb-6 max-lg:border-b max-lg:border-line lg:sticky lg:top-24 lg:self-start">
      <ul ref={row} className="relative flex gap-1 max-lg:overflow-x-auto max-lg:px-4 max-lg:pb-2 max-lg:[scrollbar-width:none] lg:flex-col">
        {SECTIONS.map(([key, href, label, icon]) => <li key={key} className="shrink-0"><Link href={`/${lang}/admin${href}`} aria-current={key === on ? "page" : undefined} className={`flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-[.95rem] font-medium whitespace-nowrap transition-colors ${key === on ? "bg-blush font-semibold text-rose-deep" : "text-muted hover:bg-blush/50 hover:text-ink"}`}>
          <Icon name={icon} size={20} />{t(label)}{key === "messages" && open > 0 && <span className="rounded-full bg-rose px-2 text-sm font-semibold text-on tabular-nums lg:ml-auto">{open}</span>}</Link></li>)}
      </ul>
    </nav>
  );
}
