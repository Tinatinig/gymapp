"use client";
import Link from "next/link";
import { useApp } from "@/components/context";
export default function NotFound() {
  const { t, lang } = useApp();
  return <div className="card grid justify-items-start gap-4"><h1 className="display text-2xl">{t("notFound")}</h1><Link className="btn" href={`/${lang}`}>{t("goHome")}</Link></div>;
}
