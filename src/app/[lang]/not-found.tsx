"use client";
import Link from "next/link";
import { useApp } from "@/components/context";
import { Cover } from "@/components/media";
export default function NotFound() {
  const { t, lang } = useApp();
  return <div className="mx-auto grid max-w-md justify-items-center gap-4 py-10 text-center"><Cover name="yoga" className="h-56 rounded-[2rem]" /><h1 className="display text-3xl">{t("notFound")}</h1><Link className="btn" href={`/${lang}`}>{t("goHome")}</Link></div>;
}
