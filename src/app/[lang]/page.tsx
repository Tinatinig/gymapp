import { Today } from "@/components/today";
import { listDishes, listPrograms, listWorkouts } from "@/lib/content";
import { FOOD } from "@/lib/media";
import { PROGRAM_GOALS } from "@/lib/types";
export default async function Page() {
  const [workouts, programs, dishes] = await Promise.all([listWorkouts(), listPrograms(), listDishes()]);
  // The welcome page shows one program per goal and a few dishes, all of them open to everyone.
  const free = programs.filter((p) => !p.premium);
  const open = dishes.filter((d) => !d.locked && FOOD.has(d.r._id));
  return <Today workouts={workouts} welcome={{
    programs: PROGRAM_GOALS.flatMap((g) => free.find((p) => p.goal === g) ?? []),
    dishes: open.filter((_, i) => i % Math.max(1, Math.floor(open.length / 8)) === 0).slice(0, 8), dishCount: dishes.length,
  }} />;
}
