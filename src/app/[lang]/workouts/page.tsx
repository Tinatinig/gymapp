import { WorkoutLibrary } from "@/components/workout-library";
import { listPrograms, listWorkouts } from "@/lib/content";
export default async function Page() {
  const [workouts, programs] = await Promise.all([listWorkouts(), listPrograms()]);
  return <WorkoutLibrary workouts={workouts} programs={programs} />;
}
