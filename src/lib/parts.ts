import type { WorkoutItem } from "./types.ts";

// The data does not say what is a warm-up, a stretch or cardio, so the exercises are listed here.
export const WARM = new Set(["Arm_Circles", "Shoulder_Circles", "Standing_Hip_Circles", "Standing_Pelvic_Tilt", "Upward_Stretch", "Cat_Stretch", "Mama_Breathing", "Post_Breathing"]);
export const STRETCH = new Set(["Cat_Stretch", "Upward_Stretch", "Standing_Lateral_Stretch", "Runners_Stretch", "Triceps_Stretch", "Side_Neck_Stretch", "Kneeling_Hip_Flexor", "Worlds_Greatest_Stretch",
  "Seated_Floor_Hamstring_Stretch", "The_Straddle", "Dancers_Stretch", "Knee_Across_The_Body", "Hug_Knees_To_Chest", "Childs_Pose",
  "Mama_Breathing", "Mama_Cat_Cow", "Mama_Rock_Back", "Mama_Butterfly", "Mama_Side_Stretch", "Post_Breathing", "Post_Chest_Opener", "Post_Open_Book"]);
export const JUMPS = new Set(["Jumping_Jacks", "High_Knees", "Butt_Kicks", "Star_Jump", "Freehand_Jump_Squat", "Mountain_Climbers"]);
export const CARDIO = new Set([...JUMPS, "Shadow_Boxing", "Treadmill_Walk", "Treadmill_Incline_Walk", "Treadmill_Run", "Stair_Climber", "Mama_March", "Mama_Side_Step"]);

export type Part = "warmup" | "strength" | "cardio" | "cooldown";
/** The part of the session each exercise belongs to, or null for sessions that are not built in parts, such as yoga. */
export function partsOf(items: Pick<WorkoutItem, "exercise">[]): Part[] | null {
  const ids = items.map((i) => i.exercise);
  const first = ids.findIndex((id) => !WARM.has(id) && !CARDIO.has(id));
  const last = ids.findLastIndex((id) => !STRETCH.has(id));
  if (first < 1 || last < first || last === ids.length - 1) return null;
  return ids.map((id, i) => (i < first ? "warmup" : i > last ? "cooldown" : CARDIO.has(id) ? "cardio" : "strength"));
}
