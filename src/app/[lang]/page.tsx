import { Today } from "@/components/today";
import { listWorkouts } from "@/lib/content";
export default async function Page() { return <Today workouts={await listWorkouts()} />; }
