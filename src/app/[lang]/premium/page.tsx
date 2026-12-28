import type { Metadata } from "next";
import { Suspense } from "react";
import { Premium } from "@/components/premium";
import { Skeleton } from "@/components/ui";
import { getViewer } from "@/lib/admin";
import { hasPremium } from "@/lib/content";
import { getFull } from "@/lib/personal-server";
import { adminDay, type Premium as Rights } from "@/lib/premium";

export const metadata: Metadata = { title: "Premium" };
export default function Page() { return <Suspense fallback={<Skeleton label="Loading" />}><Mine /></Suspense>; }

async function Mine() {
  const viewer = await getViewer(), open = await hasPremium();
  const until = viewer?.trial ? adminDay(new Date((viewer as Rights).premiumUntil!)) : null;
  return <Premium signedIn={!!viewer} asked={!!viewer?.asked} canTry={viewer?.canTry ?? true} trialUntil={until} open={open} plan={viewer && await getFull(viewer.id, open)} />;
}
