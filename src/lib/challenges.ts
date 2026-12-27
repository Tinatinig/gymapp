import type { Profile } from "./plan.ts";
import type { L, WorkoutType } from "./types.ts";

export const TASKS = ["workout", "steps", "walk", "water", "meal", "sleep", "sober", "read"] as const;
export type Task = (typeof TASKS)[number];
export type Challenge = {
  id: string; days: number; /** One payment. Without it the challenge is free. */ price?: string;
  tasks: Task[]; cover: WorkoutType; title: L; text: L; /** What she needs besides a mat. */ dumbbells?: true;
};
/* The workouts of each day are in content/challenge-days.ts, which only the server reads: paid ones stay locked. */
export const CHALLENGES: Challenge[] = [
  { id: "strong-28", days: 28, price: "$5.99", tasks: ["workout", "steps", "water", "meal", "sleep"], cover: "home",
    title: { en: "28 Days Strong", ka: "28 ძლიერი დღე", es: "28 días fuerte" },
    text: { en: "A hard four-week challenge at home. Five tasks every day and a workout that gets harder each week.", ka: "რთული ოთხკვირიანი გამოწვევა სახლში. ყოველდღე ხუთი დავალება და ვარჯიში, რომელიც ყოველ კვირა რთულდება.", es: "Un reto duro de cuatro semanas en casa. Cinco tareas al día y un entrenamiento que sube de nivel cada semana." } },
  { id: "strong-75", days: 75, price: "$11.99", tasks: ["workout", "walk", "water", "meal", "sober", "read"], cover: "weights", dumbbells: true,
    title: { en: "75 Days Strong", ka: "75 ძლიერი დღე", es: "75 días fuerte" },
    text: { en: "Our hardest challenge. Six tasks every day in three stages: build the base, get stronger, finish at full power.", ka: "ჩვენი ყველაზე რთული გამოწვევა. ყოველდღე ექვსი დავალება სამ ეტაპად: საფუძველი, მეტი ძალა და ძლიერი ფინიში.", es: "Nuestro reto más duro. Seis tareas al día en tres etapas: crea la base, gana fuerza y termina a tope." } },
  { id: "pilates-14", days: 14, tasks: ["workout", "water", "sleep"], cover: "pilates",
    title: { en: "14 days of Pilates", ka: "პილატესის 14 დღე", es: "14 días de pilates" },
    text: { en: "Short Pilates sessions for your core and glutes.", ka: "პილატესის მოკლე ვარჯიშები მუცლისა და დუნდულებისთვის.", es: "Sesiones cortas de pilates para abdomen y glúteos." } },
  { id: "steps-14", days: 14, tasks: ["steps", "water"], cover: "cardio",
    title: { en: "14 days of walking", ka: "სიარულის 14 დღე", es: "14 días caminando" },
    text: { en: "7,000 steps a day. No equipment and no workout clothes needed.", ka: "დღეში 7 000 ნაბიჯი. არც ინვენტარი გჭირდებათ და არც სპორტული ტანსაცმელი.", es: "7.000 pasos al día. Sin material ni ropa de deporte." } },
  { id: "stretch-7", days: 7, tasks: ["workout", "water"], cover: "stretching",
    title: { en: "7 days of stretching", ka: "გაწელვის 7 დღე", es: "7 días de estiramientos" },
    text: { en: "About ten minutes a day for a looser back, hips and shoulders. A good first challenge.", ka: "დღეში დაახლოებით ათი წუთი ზურგის, თეძოებისა და მხრების მოსადუნებლად. კარგი პირველი გამოწვევა.", es: "Unos diez minutos al día para soltar espalda, caderas y hombros. Un buen primer reto." } },
];
export const PAID = CHALLENGES.filter((c) => c.price);
export const findChallenge = (id: unknown) => CHALLENGES.find((c) => c.id === id);
/** How many days of a locked challenge she may see. */
export const PREVIEW_DAYS = 3;

/** `days` are the dates she finished a day on, so a missed date costs nothing. `ticks` are the tasks of one date. */
export type ActiveChallenge = { id: string; days: string[]; ticks: { date: string; done: string[] } };
export function standing(a: Pick<ActiveChallenge, "days">, total: number, now: string) {
  const done = Math.min(total, a.days.length), doneToday = a.days.includes(now);
  return { done, doneToday, finished: done >= total, /** The day she is on. */ day: Math.min(total, done + +!doneToday) };
}
type Kept = { water: Record<string, number>; waterGoal: number; logs: { date: string; workoutId: string }[] };
/** Water and the workout are ticked by themselves once they are logged in the app. */
export const logged = (task: Task, s: Kept, now: string, workout?: string) =>
  task === "water" ? (s.water[now] ?? 0) >= s.waterGoal : task === "workout" && s.logs.some((l) => l.date === now && l.workoutId === workout);
export const ticked = (a: ActiveChallenge, task: Task, now: string) => a.ticks.date === now && a.ticks.done.includes(task);

/** The paid challenges are hard: not for girls under 18, and not during pregnancy or soon after birth. */
export const maySweat = (p: Profile | null) => !p || (p.age >= 18 && p.maternity === "none");
/** Around pregnancy no challenge workout suits her, not even an easy one. */
export const barred = (c: Challenge, p: Profile | null): "chNotNow" | "chMother" | null =>
  p && p.maternity !== "none" ? (c.price || c.tasks.includes("workout") ? "chMother" : null) : c.price && !maySweat(p) ? "chNotNow" : null;

/** Stored on the account by the server: when a paid challenge was opened, and when she asked for it. */
export type Rights = { challenges?: Record<string, Date>; challengesAsked?: Record<string, Date> };
