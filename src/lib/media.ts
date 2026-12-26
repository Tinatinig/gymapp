/** Exercises with a video in public/media/moves, and recipes with a photo in public/media/food. Sources: public/media/SOURCES.md. */
export const CLIPS = new Set<string>([
  "Air_Bike",
  "Arm_Circles",
  "Bench_Dips",
  "Bent_Over_Two-Dumbbell_Row",
  "Bodyweight_Squat",
  "Bodyweight_Walking_Lunge",
  "Butt_Kicks",
  "Butt_Lift_Bridge",
  "Cat_Stretch",
  "Childs_Pose",
  "Crunches",
  "Dancers_Stretch",
  "Dead_Bug",
  "Dumbbell_Bench_Press",
  "Dumbbell_Bicep_Curl",
  "Dumbbell_Lunges",
  "Freehand_Jump_Squat",
  "Glute_Kickback",
  "Goblet_Squat",
  "High_Knees",
  "Hug_Knees_To_Chest",
  "Inchworm",
  "Incline_Push-Up",
  "Jumping_Jacks",
  "Knee_Across_The_Body",
  "Kneeling_Hip_Flexor",
  "Leg_Pull-In",
  "Mountain_Climbers",
  "One-Arm_Dumbbell_Row",
  "Pelvic_Tilt_Into_Bridge",
  "Plank",
  "Plie_Dumbbell_Squat",
  "Pushups",
  "Rear_Leg_Raises",
  "Reverse_Crunch",
  "Runners_Stretch",
  "Russian_Twist",
  "Scissor_Kick",
  "Seated_Floor_Hamstring_Stretch",
  "Shadow_Boxing",
  "Shoulder_Circles",
  "Side_Bridge",
  "Side_Lateral_Raise",
  "Side_Leg_Raises",
  "Side_Neck_Stretch",
  "Single_Leg_Glute_Bridge",
  "Split_Squats",
  "Standing_Dumbbell_Press",
  "Standing_Dumbbell_Triceps_Extension",
  "Standing_Hip_Circles",
  "Standing_Lateral_Stretch",
  "Standing_Pelvic_Tilt",
  "Star_Jump",
  "Stiff-Legged_Dumbbell_Deadlift",
  "Superman",
  "The_Straddle",
  "Triceps_Stretch",
  "Upward_Stretch",
  "Worlds_Greatest_Stretch",
]);
/** Each photo with what it shows, so Claude can pick the closest one for a new dish. */
export const FOOD = new Map<string, string>([
  ["ajapsandali-chickpeas", "stewed aubergine, pepper and tomato (ratatouille)"],
  ["apple-almonds", "a fresh apple"],
  ["chia-oats", "bowl of oatmeal with berries"],
  ["chicken-buckwheat", "grains with meat and green herbs"],
  ["cottage-cheese-fruit", "cottage cheese with strawberries"],
  ["egg-toast", "fried egg on bread with tomato"],
  ["hummus-carrots", "raw vegetable sticks with dips"],
  ["lentil-soup", "thick soup in a bowl"],
  ["lobio-bowl", "bean soup or stew"],
  ["matsoni-bowl", "white yoghurt bowls with banana"],
  ["oats-berries", "breakfast bowl with berries and walnuts"],
  ["paneer-peppers", "stuffed green pepper with grains"],
  ["salmon-vegetables", "salmon with beans and potatoes"],
  ["tofu-rice", "vegetables with white rice"],
  ["tuna-potato", "tuna salad with green beans and egg"],
]);
const BY_MEAL = { breakfast: "chia-oats", lunch: "lentil-soup", dinner: "ajapsandali-chickpeas", snack: "hummus-carrots" };
/** Library dishes without a photo of their own. */
const SIMILAR: Record<string, string> = { "chicken-bulgur": "chicken-buckwheat" };
/** Every dish gets a photo: its own, the one chosen for it, or a plant-based one for that meal. */
export const photoOf = (r: { _id: string; photo?: string }, meal: keyof typeof BY_MEAL) =>
  FOOD.has(r._id) ? r._id : r.photo && FOOD.has(r.photo) ? r.photo : SIMILAR[r._id] ?? BY_MEAL[meal];

/** The exercise whose picture stands for a library workout. Prenatal and postnatal keep their own cover photo. */
const FACE: Record<string, string> = {
  "pilates-first-steps": "Pelvic_Tilt_Into_Bridge", "pilates-core": "Air_Bike", "pilates-glutes": "Glute_Kickback",
  "yoga-morning": "Kneeling_Hip_Flexor", "yoga-evening": "Seated_Floor_Hamstring_Stretch", "yoga-strength-flow": "Worlds_Greatest_Stretch",
  "weights-full-body": "Goblet_Squat", "weights-legs-glutes": "Stiff-Legged_Dumbbell_Deadlift", "weights-upper": "Dumbbell_Bicep_Curl", "weights-gym-push-pull": "One-Arm_Dumbbell_Row",
  "cardio-low-impact": "Jumping_Jacks", "cardio-hiit": "Shadow_Boxing",
  "stretch-full-body": "Runners_Stretch", "stretch-gentle": "Hug_Knees_To_Chest", "mobility-hips-shoulders": "Upward_Stretch",
  "home-glutes": "Bodyweight_Squat", "home-core": "Plank", "home-full-body": "Mountain_Climbers",
};
/** Undefined means the cover photo of its type. An admin can remove an exercise, so the choice is checked. */
export function photoOfWorkout(w: { _id: string; type: string; items: { exercise: string }[] }) {
  if (w.type === "prenatal" || w.type === "postnatal") return undefined;
  const ids = w.items.map((i) => i.exercise).filter((id) => CLIPS.has(id));
  return ids.includes(FACE[w._id]) ? FACE[w._id] : ids[0];
}
