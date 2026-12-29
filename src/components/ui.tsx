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
  admin: "M12 3.5l7 2.5v5.5c0 4.5-2.8 7.5-7 9-4.2-1.5-7-4.5-7-9V6zM9 12l2.2 2.2L15.2 10",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z", sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  swap: "M5 9h13M15 6l3 3-3 3M19 15H6M9 12l-3 3 3 3",
  sound: "M4 10v4h3.5L12 18V6L7.5 10zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11", mute: "M4 10v4h3.5L12 18V6L7.5 10zM16 10l4 4M20 10l-4 4",
  target: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z", gear: "M9.5 9.5V7a2.5 2.5 0 0 1 5 0v2.5M7.5 9.5h9L19 19.5H5z", bell: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4",
  globe: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16M12 4c-5 5-5 11 0 16M12 4c5 5 5 11 0 16", star: "M12 4.5l2.3 4.8 5.2.7-3.8 3.6.9 5.2L12 16.3l-4.6 2.5.9-5.2L4.5 10l5.2-.7z", mail: "M4 6.5h16v11H4zM4 7.5l8 6 8-6",
  grid: "M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z", bars: "M5 19.5V13M12 19.5v-15M19 19.5v-9", photo: "M4 5.5h16v13H4zM4 15.5l4.5-4.5 4 4 3-3 4.5 4.5M15.5 9h.01", search: "M10.5 5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM14.5 14.5 19.5 19.5",
  close: "M6 6l12 12M18 6 6 18", list: "M9 7h11M9 12h11M9 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01", play: "M8 5.5v13l10.5-6.5z", pause: "M9 6v12M15 6v12", previous: "M18 6.5v11L9.5 12zM6 6.5v11", following: "M6 6.5v11l8.5-5.5zM18 6.5v11",
  leave: "M13 4.5H5.5v15H13M10 12h10M16.5 8.5 20 12l-3.5 3.5",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  back: "M14 6l-6 6 6 6", forward: "M10 6l6 6-6 6", plus: "M12 6v12M6 12h12", minus: "M6 12h12", check: "M5 12.5 10 17l9-10", down: "M6 10l6 6 6-6", trash: "M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7",
};
export const Icon = ({ name, size = 22 }: { name: keyof typeof paths; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0"><path d={paths[name]} /></svg>
);

export const PageHead = ({ title, text, back, backLabel }: { title: string; text?: string; back?: string; backLabel?: string }) => (
  <header className="mb-7">
    {back && <Link href={back} className="-ml-1 mb-3 inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-ink"><Icon name="back" size={18} />{backLabel}</Link>}
    <h1 className="display text-[2rem] wrap-anywhere max-sm:[:lang(ka)_&]:text-[1.8rem] sm:text-[2.5rem]">{title}</h1>
    {text && <p className="mt-2 max-w-xl text-lg text-muted">{text}</p>}
  </header>
);

/** Top of a workout or a meal plan: clean photo, title on plum. */
export const Hero = ({ photo, title, text, back, backLabel }: { photo: ReactNode; title: string; text: string; back: string; backLabel: string }) => (
  <div className="relative -mx-4 -mt-4 overflow-hidden bg-plum text-white sm:mx-0 sm:mt-0 sm:grid sm:min-h-80 sm:grid-cols-[1fr_1.4fr] sm:rounded-[2rem]">
    {photo}
    <Link href={back} aria-label={backLabel} className="absolute top-4 left-4 grid size-12 place-items-center rounded-full bg-plum/75 hover:bg-plum"><Icon name="back" /></Link>
    <div className="@container grid content-center gap-1.5 px-5 py-6 sm:p-8 sm:pt-20">
      <h1 className="display plum-title wrap-anywhere">{title}</h1>
      <p className="max-w-lg text-lg">{text}</p>
    </div>
  </div>
);
export const heroPhoto = "aspect-3/2 max-h-[34dvh] w-full sm:order-last sm:aspect-auto sm:h-full sm:max-h-none";

export const Skeleton = ({ label }: { label: string }) => (
  <div role="status" aria-label={label} className="grid animate-pulse gap-4 motion-reduce:animate-none">
    <div className="h-10 w-1/2 rounded-xl bg-line" /><div className="h-44 rounded-3xl bg-line/70" /><div className="h-28 rounded-3xl bg-line/70" />
  </div>
);

export const LockPanel = ({ t, lang, mama }: { t: T; lang: Lang; /** For pregnancy and after-birth content. */ mama?: boolean }) => (
  <div className="card flex flex-wrap items-center gap-4 bg-sand!">
    <span className="grid size-11 place-items-center rounded-full bg-card"><Icon name="lock" /></span>
    <div className="min-w-48 flex-1"><p className="font-semibold">{t(mama ? "mmLocked" : "locked")}</p><p className="text-sm text-muted">{t(mama ? "mmLockedText" : "lockedText")}</p></div>
    <Link href={`/${lang}/${mama ? "mama#plan" : "premium"}`} className="btn-quiet">{t("learnMore")}</Link>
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
