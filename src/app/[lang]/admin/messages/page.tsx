import type { Metadata } from "next";
import { AdminNav } from "@/components/admin-bits";
import { AutoRefresh } from "@/components/auto-refresh";
import { MessageActions } from "@/components/message-actions";
import { PageHead } from "@/components/ui";
import { adminViewer } from "@/lib/admin";
import { locale, translator } from "@/lib/i18n";
import { listMessages } from "@/lib/messages";
import type { Lang } from "@/lib/types";

export const metadata: Metadata = { robots: { index: false } };
/** Always the current messages, so nothing here can be prepared in advance. */
export const instant = false;

export default async function Page({ params }: PageProps<"/[lang]/admin/messages">) {
  const lang = (await params).lang as Lang, t = translator(lang);
  await adminViewer(lang);
  const messages = await listMessages(), when = new Intl.DateTimeFormat(locale(lang), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tbilisi" });
  return (
    <>
      <AutoRefresh />
      <AdminNav lang={lang} on="messages" />
      <PageHead title={t("aMessages")} />
      {messages.length ? <ul className="grid gap-4">{messages.map((m) => (
        <li key={m._id} className={`card p-5! ${m.done ? "opacity-75" : ""}`}>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="font-semibold">{t(`ct_${m.topic}`)}</span>{m.done && <span className="tag">{t("aAnswered")}</span>}<span className="text-sm text-muted">{when.format(m.createdAt)}</span></p>
          <p className="mt-1 text-sm wrap-anywhere text-muted">{m.name && `${m.name}, `}{m.email}{!m.userId && `. ${t("aUnproven")}`}</p>
          <p className="mt-3 wrap-anywhere whitespace-pre-wrap">{m.text}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3"><a className="btn" href={`mailto:${m.email}?subject=Fitwomen`}>{t("aReply")}</a><MessageActions id={m._id} done={m.done} /></div>
        </li>))}</ul> : <p className="card py-10! text-center text-muted">{t("aNoMessages")}</p>}
    </>
  );
}
