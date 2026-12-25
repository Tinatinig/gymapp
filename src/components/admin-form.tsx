"use client";
import { useActionState, useState, useTransition } from "react";
import { deleteAction, loginAction, saveAction } from "@/app/admin/actions";
import { SCHEMA, type Field } from "@/lib/schema";
import { LANG_NAMES } from "@/lib/i18n";
import type { CollectionName, Lang } from "@/lib/types";

type Rec = Record<string, unknown>;
type Options = Record<string, [string, string][]>;

export function LoginForm() {
  const [error, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="card mx-auto mt-16 grid max-w-sm gap-4">
      <h1 className="display text-2xl">Admin</h1>
      <label><span className="label">Password</span><input className="input" type="password" name="password" autoComplete="current-password" required /></label>
      {error && <p role="alert" className="text-sm text-rose-deep">{error}</p>}
      <button className="btn" disabled={pending}>Sign in</button>
    </form>
  );
}

function blank(f: Field): unknown {
  switch (f.kind) {
    case "text2": return { en: "", ka: "", es: "" };
    case "lines2": return { en: [], ka: [], es: [] };
    case "bool": return false;
    case "number": return f.key === "portion" ? 1 : f.min;
    case "select": return f.options[0];
    case "ref": return "";
    default: return [];
  }
}

function Input({ f, value, onChange, options }: { f: Field; value: unknown; onChange: (v: unknown) => void; options: Options }) {
  const hint = f.hint && <span className="mb-2 block text-sm text-muted">{f.hint}</span>;
  const pick = (v: string, set: (v: string) => void, from: string, label: string) => <select className="input" aria-label={label} value={v} onChange={(e) => set(e.target.value)}><option value="">Choose…</option>{options[from].map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select>;
  if (f.kind === "text2" || f.kind === "lines2") {
    const v = value as Record<Lang, string | string[]>;
    return <fieldset><legend className="label">{f.label}</legend>{hint}<div className="grid gap-3 sm:grid-cols-3">{(["en", "ka", "es"] as const).map((l) => <label key={l} lang={l}><span className="text-sm text-muted">{LANG_NAMES[l]}</span>
      <textarea className="input" rows={f.kind === "text2" ? 2 : 5} value={f.kind === "text2" ? v[l] : (v[l] as string[]).join("\n")} onChange={(e) => onChange({ ...v, [l]: f.kind === "text2" ? e.target.value : e.target.value.split("\n") })} /></label>)}</div></fieldset>;
  }
  if (f.kind === "lines") return <label className="block"><span className="label">{f.label}</span>{hint}<textarea className="input" rows={3} value={(value as string[]).join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} /></label>;
  if (f.kind === "bool") return <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" className="size-5 accent-rose" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{f.label}</label>;
  if (f.kind === "number") return <label className="block"><span className="label">{f.label}</span><input className="input" type="number" min={f.min} max={f.max} step={f.step ?? 1} value={value as number | string} onChange={(e) => onChange(e.target.value)} /></label>;
  if (f.kind === "select") return <label className="block"><span className="label">{f.label}</span><select className="input" value={value as string} onChange={(e) => onChange(e.target.value)}>{f.options.map((o) => <option key={o}>{o}</option>)}</select></label>;
  if (f.kind === "ref") return <div><span className="label">{f.label}</span>{pick(value as string, onChange, f.from, f.label)}</div>;
  if (f.kind === "multi") { const v = value as string[]; return <fieldset><legend className="label">{f.label}</legend><div className="flex flex-wrap gap-2">{f.options.map((o) => <button type="button" key={o} aria-pressed={v.includes(o)} className="chip" onClick={() => onChange(v.includes(o) ? v.filter((x) => x !== o) : [...v, o])}>{o}</button>)}</div></fieldset>; }

  if (f.kind !== "refs" && f.kind !== "rows") return null;
  const rows = value as unknown[];
  const move = (i: number, by: number) => { const n = [...rows]; [n[i], n[i + by]] = [n[i + by], n[i]]; onChange(n); };
  const put = (i: number, v: unknown) => onChange(rows.map((r, n) => (n === i ? v : r)));
  return (
    <fieldset><legend className="label">{f.label}</legend>{hint}
      <ol className="grid gap-3">{rows.map((row, i) => (
        <li key={i} className="flex flex-wrap items-end gap-2 rounded-2xl border border-line p-3">
          {f.kind === "refs" ? <div className="min-w-48 flex-1">{pick(row as string, (v) => put(i, v), f.from, `${f.label} ${i + 1}`)}</div>
            : f.fields.map((x) => <div key={x.key} className={x.kind === "ref" ? "min-w-44 flex-1" : "w-24"}><Input f={x} value={(row as Rec)[x.key]} onChange={(v) => put(i, { ...(row as Rec), [x.key]: v })} options={options} /></div>)}
          <span className="flex"><button type="button" className="size-11" aria-label={`Move row ${i + 1} up`} disabled={!i} onClick={() => move(i, -1)}>↑</button><button type="button" className="size-11" aria-label={`Move row ${i + 1} down`} disabled={i === rows.length - 1} onClick={() => move(i, 1)}>↓</button><button type="button" className="min-h-11 px-2 text-sm text-rose-deep" aria-label={`Remove row ${i + 1}`} onClick={() => onChange(rows.filter((_, n) => n !== i))}>Remove</button></span>
        </li>))}</ol>
      <button type="button" className="btn-quiet mt-3" onClick={() => onChange([...rows, f.kind === "refs" ? "" : { ...f.blank }])}>Add row</button>
    </fieldset>
  );
}

export function AdminForm({ collection, id, initial, options }: { collection: CollectionName; id: string | null; initial: Rec; options: Options }) {
  const { fields } = SCHEMA[collection];
  const [doc, setDoc] = useState<Rec>(() => Object.fromEntries(fields.map((f) => [f.key, initial[f.key] ?? blank(f)])));
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, start] = useTransition();
  const run = (job: () => Promise<{ errors: string[] }>) => start(async () => { const r = await job(); if (r) setErrors(r.errors); });
  return (
    <form noValidate className="card grid gap-6" onSubmit={(e) => { e.preventDefault(); run(() => saveAction(collection, id, doc)); }}>
      {fields.map((f) => <Input key={f.key} f={f} value={doc[f.key]} options={options} onChange={(v) => setDoc((d) => ({ ...d, [f.key]: v }))} />)}
      {errors.length > 0 && <div role="alert" className="rounded-2xl bg-blush px-4 py-3 text-sm"><p className="font-semibold">Not saved:</p><ul className="list-disc pl-5">{errors.map((e) => <li key={e}>{e}</li>)}</ul></div>}
      <div className="flex flex-wrap justify-between gap-3"><button className="btn" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
        {id && <button type="button" className="btn-quiet text-rose-deep" disabled={pending} onClick={() => { if (confirm("Delete this item? This cannot be undone.")) run(() => deleteAction(collection, id)); }}>Delete</button>}</div>
    </form>
  );
}
