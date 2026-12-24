import { WeekPlan } from "@/components/week-plan";
import { listWorkouts } from "@/lib/content";
export default async function Page() { return <WeekPlan workouts={await listWorkouts()} />; }
