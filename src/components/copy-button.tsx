"use client";
import { useState } from "react";
import { useApp } from "./context";

/** Copies an address. `name` tells several of these buttons apart for screen readers. */
export function CopyButton({ text, name }: { text: string; name?: string }) {
  const { t } = useApp(), [state, setState] = useState<"" | "copied" | "failed">("");
  return <>
    <button type="button" className="btn-quiet" onClick={() => navigator.clipboard.writeText(text).then(() => setState("copied"), () => setState("failed"))}>{t(state === "copied" ? "aCopied" : "aCopy")}{name && <span className="sr-only">: {name}</span>}</button>
    <span role="alert" className="w-full text-sm font-semibold text-rose-deep empty:hidden">{state === "failed" && t("ctFailed")}</span>
  </>;
}
