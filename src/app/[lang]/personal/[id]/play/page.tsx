import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Player } from "@/components/player";
import { Skeleton } from "@/components/ui";
import { getPersonal } from "@/lib/personal-server";
type Props = PageProps<"/[lang]/personal/[id]/play">;
export default function Page({ params }: Props) { return <Suspense fallback={<Skeleton label="Loading" />}><Play params={params} /></Suspense>; }

async function Play({ params }: Pick<Props, "params">) {
  const { lang, id } = await params;
  const plan = await getPersonal(id);
  if (plan?.kind !== "workout") notFound();
  return <Player workout={plan.workout} exercises={plan.exercises} back={`/${lang}/personal/${id}`} />;
}
