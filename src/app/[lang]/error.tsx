"use client";
import { useApp } from "@/components/context";
export default function ErrorPage() {
  const { t } = useApp();
  return (
    <div className="card grid justify-items-start gap-3">
      <h1 className="display text-2xl">{t("errorTitle")}</h1><p className="text-muted">{t("errorText")}</p>
      <button className="btn" onClick={() => location.reload()}>{t("retry")}</button>
    </div>
  );
}
