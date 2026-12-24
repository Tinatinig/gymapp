import { CyclePage } from "@/components/cycle-page";
import { listWorkouts } from "@/lib/content";
export default async function Page() { return <CyclePage workouts={await listWorkouts()} />; }
