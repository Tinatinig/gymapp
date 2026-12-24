import { WorkoutLibrary } from "@/components/workout-library";
import { listWorkouts } from "@/lib/content";
export default async function Page() { return <WorkoutLibrary workouts={await listWorkouts()} />; }
