import type { Metadata } from "next";
import { Suspense } from "react";
import { Premium } from "@/components/premium";
import { Skeleton } from "@/components/ui";
import { getViewer } from "@/lib/admin";
import { hasPremium } from "@/lib/content";
import { getFull } from "@/lib/personal-server";

export const metadata: Metadata = { title: "Premium" };
export default function Page() { return <Suspense fallback={<Skeleton label="Loading" />}><Mine /></Suspense>; }

async function Mine() {
  const viewer = await getViewer(), open = await hasPremium();
  return <Premium signedIn={!!viewer} asked={!!viewer?.asked} open={open} plan={viewer && await getFull(viewer.id, open)} />;
}
