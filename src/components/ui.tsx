import Link from "next/link";
import type { ReactNode } from "react";
import type { T } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

const paths = {
  today: "M4 11.5 12 5l8 6.5V20H4z",
  workouts: "M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12",
  meals: "M5 11h14a7 7 0 0 1-14 0zM12 8c0-3 2-4 4-4 0 2-1 4-4 4zM8 21h8",
  cycle: "M12 4a8 8 0 1 0 8 8M12 4l3-2M12 4l3 3",
  progress: "M4 19h16M6 15l4-5 3 3 5-7",
  settings: "M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M8 15v4",
  account: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  back: "M14 6l-6 6 6 6", forward: "M10 6l6 6-6 6", plus: "M12 6v12M6 12h12", minus: "M6 12h12", check: "M5 12.5 10 17l9-10", down: "M6 10l6 6 6-6", trash: "M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7",
};
export const Icon = ({ name, size = 22 }: { name: keyof typeof paths; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0"><path d={paths[name]} /></svg>
);

export const PageHead = ({ title, text, back, backLabel }: { title: string; text?: string; back?: string; backLabel?: string }) => (
  <header className="mb-7">
    {back && <Link href={back} className="-ml-1 mb-3 inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="back" size={18} />{backLabel}</Link>}
    <h1 className="display text-[2rem] sm:text-[2.5rem]">{title}</h1>
    {text && <p className="mt-2 max-w-xl text-lg text-muted">{text}</p>}
  </header>
);

export const Skeleton = ({ label }: { label: string }) => (
  <div role="status" aria-label={label} className="grid animate-pulse gap-4 motion-reduce:animate-none">
    <div className="h-10 w-1/2 rounded-xl bg-line" /><div className="h-44 rounded-3xl bg-line/70" /><div className="h-28 rounded-3xl bg-line/70" />
  </div>
);

export const LockPanel = ({ t, lang }: { t: T; lang: Lang }) => (
  <div className="card flex flex-wrap items-center gap-4 bg-sand!">
    <span className="grid size-11 place-items-center rounded-full bg-card"><Icon name="lock" /></span>
    <div className="min-w-48 flex-1"><p className="font-semibold">{t("locked")}</p><p className="text-sm text-muted">{t("lockedText")}</p></div>
    <Link href={`/${lang}/premium`} className="btn-quiet">{t("learnMore")}</Link>
  </div>
);

export const Notice = ({ children }: { children: ReactNode }) => (
  <p role="note" className="rounded-2xl border border-rose/30 bg-blush/60 px-4 py-3 text-sm">{children}</p>
);

export function Photo({ images, alt, missing, className = "" }: { images: string[]; alt: string; missing: string; className?: string }) {
  if (!images.length) return <div className={`photo grid place-items-center text-center text-xs text-muted ${className}`}>{missing}</div>;
  return (
    <div className={`photo ${className}`}>
      {/* Small local files; the image optimizer would only add cost. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {images.slice(0, 2).map((src, i) => <img key={src} src={src} alt={i ? "" : alt} loading="lazy" className={i ? "photo-b" : ""} />)}
    </div>
  );
}

export function Choices<V extends string | number>({ label, options, value, onChange, multi, hideLabel, scroll }: {
  label: string; options: { value: V; label: string; hint?: string }[]; hideLabel?: boolean; scroll?: boolean;
} & ({ multi?: false; value: V | null; onChange: (v: V) => void } | { multi: true; value: V[]; onChange: (v: V[]) => void })) {
  return (
    <div role="group" aria-label={label}>
      {!hideLabel && <p className="label">{label}</p>}
      <div data-scroll={scroll} className={scroll ? "scroll-row" : options[0]?.hint ? "grid gap-2" : "flex flex-wrap gap-2"}>
        {options.map((o) => {
          const on = multi ? value.includes(o.value) : value === o.value;
          return (
            <button key={o.value} type="button" aria-pressed={on} className={`chip ${o.hint ? "justify-between py-3!" : ""}`}
              onClick={() => multi ? onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value]) : onChange(o.value)}>
              {o.hint ? <span>{o.label}<span className="block text-sm font-normal opacity-80">{o.hint}</span></span> : o.label}{on && (multi || o.hint) && <Icon name="check" size={16} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
