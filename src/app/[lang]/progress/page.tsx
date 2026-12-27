import { Suspense } from "react";
import { SavedPlans } from "@/components/my-plans";
import { Progress } from "@/components/progress";
import { getViewer } from "@/lib/admin";
import { hasPremium } from "@/lib/content";
import { getFull, listPersonal } from "@/lib/personal-server";

export default function Page() { return <Progress saved={<Suspense><Saved /></Suspense>} />; }

async function Saved() {
  const viewer = await getViewer();
  if (!viewer) return null;
  const [full, { items }] = await Promise.all([hasPremium().then((open) => getFull(viewer.id, open)), listPersonal(viewer.id)]);
  return <SavedPlans full={full && { workouts: full.days.length, days: full.meals.days }} items={items} />;
}
