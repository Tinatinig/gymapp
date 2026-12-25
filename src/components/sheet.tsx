"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useApp } from "./context";
import { Icon } from "./ui";

/** Closes on a press outside it, but not when a text selection is dragged out.
 *  A panel that slides up on phones and opens in the middle on wide screens. `labelledBy` is the id of its heading. */
export function Sheet({ labelledBy, className = "", onClose, children }: { labelledBy: string; className?: string; onClose: () => void; children: ReactNode }) {
  const { t } = useApp();
  const sheet = useRef<HTMLDialogElement>(null), page = useRef<HTMLDivElement>(null), outside = useRef(false);
  useEffect(() => { const d = sheet.current; d?.showModal(); page.current?.focus(); return () => d?.close(); }, []);
  return (
    <dialog ref={sheet} className={`sheet ${className}`} aria-labelledby={labelledBy} onClose={() => { if (!sheet.current?.open) onClose(); }} onPointerDown={(e) => { outside.current = e.target === sheet.current; }} onClick={(e) => { if (outside.current && e.target === sheet.current) sheet.current.close(); }}>
      <button type="button" aria-label={t("close")} onClick={() => sheet.current?.close()} className="absolute top-4 right-4 z-10 grid size-12 place-items-center rounded-full bg-plum/75 text-white hover:bg-plum"><Icon name="close" /></button>
      <div ref={page} role="region" aria-labelledby={labelledBy} tabIndex={0} className="max-h-[calc(100dvh-1.5rem)] outline-none overflow-y-auto overscroll-contain md:max-h-[88dvh]">{children}</div>
    </dialog>
  );
}
